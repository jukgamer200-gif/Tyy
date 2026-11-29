import { NextResponse } from "next/server";
import { db } from "@/db";
import { coupons, hostingPlans, orders, payments } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { desc, eq, sql } from "drizzle-orm";
import { randomBytes } from "crypto";
import { getSessionUser } from "@/lib/auth";
import { asString, normalizeHostname, oneOf } from "@/lib/validate";
import { checkRateLimit, clientIpFromHeaders, rateLimitResponse } from "@/lib/rate-limit";

const BILLING_CYCLES = ["monthly", "quarterly", "annual"] as const;
const CYCLE_MULTIPLIER: Record<(typeof BILLING_CYCLES)[number], number> = {
  monthly: 1,
  quarterly: 2.85, // 5% off vs 3 × monthly
  annual: 10, // 2 months free vs 12 × monthly
};
const PAYMENT_METHODS = ["card", "paypal", "crypto"] as const;
const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY"] as const;

export async function GET() {
  try {
    await ensureSeeded();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ status: "error", message: "Authentication required." }, { status: 401 });
    }
    const rows =
      user.role === "admin"
        ? await db.select().from(orders).orderBy(desc(orders.createdAt))
        : await db
            .select()
            .from(orders)
            .where(eq(orders.customerEmail, user.email))
            .orderBy(desc(orders.createdAt));
    return NextResponse.json({ status: "ok", orders: rows });
  } catch (error) {
    console.error("orders GET error", error);
    return NextResponse.json(
      { status: "error", message: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { status: "error", message: "Please sign in to place an order." },
        { status: 401 }
      );
    }
    const ip = clientIpFromHeaders(request.headers);
    const rl = checkRateLimit(`orders:create:${user.id}:${ip}`, 10, 60);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

    const body = await request.json().catch(() => null);

    // Client may pick WHAT to order — never the price.
    const planCode = asString(body?.planCode, 64).toUpperCase();
    const billingCycle = oneOf(body?.billingCycle, BILLING_CYCLES, "monthly");
    const paymentMethod = oneOf(body?.paymentMethod, PAYMENT_METHODS, "card");
    const currency = oneOf(body?.currency, CURRENCIES, "USD");
    const location = asString(body?.location, 120) || "Germany";
    const osOrSoftware = asString(body?.osOrSoftware, 160) || "Ubuntu 24.04 LTS";
    const hostname = normalizeHostname(body?.hostname);
    const couponCode = asString(body?.couponCode, 32).toUpperCase();

    if (!planCode) {
      return NextResponse.json({ status: "error", message: "planCode is required." }, { status: 400 });
    }
    if (!hostname) {
      return NextResponse.json(
        { status: "error", message: "Please provide a valid hostname (e.g. node01.example.com)." },
        { status: 400 }
      );
    }

    const [plan] = await db
      .select()
      .from(hostingPlans)
      .where(eq(hostingPlans.planCode, planCode))
      .limit(1);

    if (!plan) {
      return NextResponse.json(
        { status: "error", message: `Unknown plan code "${planCode}".` },
        { status: 400 }
      );
    }
    if (!plan.inStock) {
      return NextResponse.json(
        { status: "error", message: "This plan is currently out of stock." },
        { status: 409 }
      );
    }

    // Server-authoritative pricing — client-sent prices are never trusted.
    const subtotal = Number((plan.priceMonthly * CYCLE_MULTIPLIER[billingCycle]).toFixed(2));

    let discountRate = 0;
    let appliedCoupon: string | null = null;
    if (couponCode) {
      const [coupon] = await db
        .select()
        .from(coupons)
        .where(eq(coupons.code, couponCode))
        .limit(1);
      if (
        coupon &&
        coupon.active &&
        (coupon.maxRedemptions == null || coupon.redeemedCount < coupon.maxRedemptions)
      ) {
        discountRate = coupon.percentOff / 100;
        appliedCoupon = coupon.code;
      }
    }
    const discountAmount = Number((subtotal * discountRate).toFixed(2));
    const totalAmount = Number((subtotal - discountAmount).toFixed(2));

    // Insert with a random suffix; enforce uniqueness with retry on conflict.
    let createdOrder = null;
    for (let attempt = 0; attempt < 3 && !createdOrder; attempt++) {
      const orderNumber = `RX-2026-${randomBytes(4).toString("hex").toUpperCase()}`;
      try {
        const [row] = await db
          .insert(orders)
          .values({
            orderNumber,
            customerEmail: user.email,
            customerName: user.name,
            planCode: plan.planCode,
            planName: plan.name,
            category: plan.category,
            location,
            osOrSoftware,
            hostname,
            billingCycle,
            couponCode: appliedCoupon,
            discountAmount,
            totalAmount,
            currency,
            paymentMethod,
            status: "pending_payment",
            provisionedInstanceId: null,
          })
          .returning();
        createdOrder = row;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (!msg.includes("unique") && !msg.includes("duplicate")) throw err;
      }
    }
    if (!createdOrder) {
      throw new Error("Could not allocate a unique order number.");
    }

    await db.insert(payments).values({
      orderNumber: createdOrder.orderNumber,
      amount: totalAmount,
      currency,
      method: paymentMethod,
      status: "pending",
    });

    return NextResponse.json(
      {
        status: "ok",
        message: "Order created. Complete payment verification to provision your service.",
        order: createdOrder,
        breakdown: {
          planCode: plan.planCode,
          unitPrice: plan.priceMonthly,
          cycle: billingCycle,
          subtotal,
          discountRate,
          discountAmount,
          totalAmount,
          couponApplied: appliedCoupon,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("orders POST error", error);
    return NextResponse.json(
      { status: "error", message: "Could not create your order. Please try again." },
      { status: 500 }
    );
  }
}
