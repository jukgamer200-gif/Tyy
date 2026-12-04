import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  auditLogs,
  coupons,
  hostingPlans,
  orders,
  payments,
  serverInstances,
} from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { randomBytes } from "crypto";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { checkRateLimit, clientIpFromHeaders, rateLimitResponse } from "@/lib/rate-limit";
import { getProvisioner } from "@/lib/provisioning";
import { oneOfOrNull } from "@/lib/validate";

export async function POST(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    await ensureSeeded();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ status: "error", message: "Authentication required." }, { status: 401 });
    }
    const ip = clientIpFromHeaders(request.headers);
    const rl = checkRateLimit(`orders:pay:${user.id}:${ip}`, 10, 60);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

    const { orderNumber } = await context.params;
    const cleanOrderNumber = orderNumber.slice(0, 40);

    const body = await request.json().catch(() => null);
    const action = oneOfOrNull(body?.action, ["simulate_payment", "admin_confirm"] as const) ?? "simulate_payment";

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, cleanOrderNumber))
      .limit(1);

    if (!order) {
      return NextResponse.json({ status: "error", message: "Order not found." }, { status: 404 });
    }
    if (user.role !== "admin" && order.customerEmail !== user.email) {
      return NextResponse.json({ status: "error", message: "You do not own this order." }, { status: 403 });
    }
    if (order.status !== "pending_payment") {
      return NextResponse.json(
        { status: "error", message: `Order ${order.orderNumber} is already "${order.status}".` },
        { status: 409 }
      );
    }

    const pspMode = (process.env.REXA_PSP || "unconfigured").toLowerCase();

    if (action === "simulate_payment" && pspMode !== "simulated") {
      return NextResponse.json(
        {
          status: "error",
          message:
            "No payment gateway is configured for this environment, so payments cannot be captured. " +
            "Set REXA_PSP=simulated for demos, or have an admin confirm payment via action=admin_confirm.",
        },
        { status: 409 }
      );
    }
    if (action === "admin_confirm" && user.role !== "admin") {
      return NextResponse.json(
        { status: "error", message: "Only admins can manually confirm payments." },
        { status: 403 }
      );
    }

    // 1) Capture payment
    const paymentRef =
      action === "simulate_payment"
        ? `sim-pay-${randomBytes(8).toString("hex")}`
        : `admin-confirmed-by-${user.email}`;

    await db
      .update(payments)
      .set({ status: "paid", providerRef: paymentRef })
      .where(and(eq(payments.orderNumber, order.orderNumber), eq(payments.status, "pending")));

    if (order.couponCode) {
      await db
        .update(coupons)
        .set({ redeemedCount: sql`${coupons.redeemedCount} + 1` })
        .where(eq(coupons.code, order.couponCode));
    }

    await db.insert(auditLogs).values({
      actorEmail: user.email,
      action: action === "simulate_payment" ? "payment.simulated" : "payment.admin_confirmed",
      target: order.orderNumber,
      detailsJson: { method: order.paymentMethod, amount: order.totalAmount, currency: order.currency, paymentRef },
    });

    // 2) Mark order paid
    await db
      .update(orders)
      .set({ status: "paid" })
      .where(eq(orders.orderNumber, order.orderNumber));

    // 3) Provision against the configured provider (never fabricated)
    const [plan] = await db
      .select()
      .from(hostingPlans)
      .where(eq(hostingPlans.planCode, order.planCode))
      .limit(1);

    const locationCountry = (() => {
      const l = order.location.toLowerCase();
      if (l.includes("germany")) return "DE";
      if (l.includes("singapore")) return "SG";
      if (l.includes("netherlands") || l.includes("amsterdam")) return "NL";
      if (l.includes("japan") || l.includes("tokyo")) return "JP";
      if (l.includes("usa") || l.includes("dallas") || l.includes("ashburn") || l.includes("new york")) return "US";
      return "US";
    })();

    const instanceId = `${order.category.replace(/[^a-z0-9-]/gi, "-").slice(0, 12)}-${randomBytes(4).toString("hex")}`;
    const panelType =
      order.category === "vps" || order.category === "vds"
        ? "KVM VirtFusion"
        : order.category === "dedicated"
          ? "IPMI Bare Metal"
          : order.category === "webhosting"
            ? "cPanel / DirectAdmin"
            : "Pterodactyl Panel";

    const provisioner = getProvisioner(order.category);
    const result = await provisioner.provision({
      instanceId,
      planCode: order.planCode,
      planName: order.planName,
      category: order.category,
      osOrSoftware: order.osOrSoftware,
      hostname: order.hostname,
      location: order.location,
      ownerEmail: order.customerEmail,
      cpuSpecs: plan?.cpuCores ?? "See plan",
      ramSpecs: plan?.ram ?? "See plan",
      storageSpecs: plan?.storage ?? "See plan",
    });

    await db.insert(auditLogs).values({
      actorEmail: user.email,
      action: `provision.${result.status}`,
      target: instanceId,
      detailsJson: {
        orderNumber: order.orderNumber,
        provider: result.provider,
        simulated: result.simulated,
        providerRef: result.providerRef ?? null,
        message: result.message,
      },
    });

    if (result.status === "failed") {
      return NextResponse.json(
        {
          status: "error",
          message: `Payment captured, but provisioning failed: ${result.message}`,
          orderNumber: order.orderNumber,
          orderStatus: "paid",
        },
        { status: 502 }
      );
    }

    const [instance] = await db
      .insert(serverInstances)
      .values({
        instanceId,
        name: `${order.planName} — ${order.hostname}`,
        hostname: order.hostname,
        category: order.category,
        planCode: order.planCode,
        panelType,
        osOrSoftware: order.osOrSoftware,
        location: order.location,
        countryCode: locationCountry,
        ipAddress: result.ipAddress ?? null,
        ipv6Address: result.ipv6Address ?? null,
        status: result.status === "provisioned" ? "running" : "awaiting_provider",
        cpuSpecs: plan?.cpuCores ?? "See plan",
        ramSpecs: plan?.ram ?? "See plan",
        storageSpecs: plan?.storage ?? "See plan",
        bandwidthSpecs: plan?.bandwidth ?? "Unmetered",
        cpuLoadPercent: result.simulated ? 12 : 0,
        ramUsedPercent: result.simulated ? 18 : 0,
        ddosMitigationPps: 0,
        ddosProtected: true,
        priceMonthly: plan?.priceMonthly ?? 0,
        ownerEmail: order.customerEmail,
        provider: result.provider,
        providerRef: result.providerRef ?? null,
      })
      .returning();

    const finalStatus = result.status === "provisioned" ? "provisioned" : "paid";
    await db
      .update(orders)
      .set({ status: finalStatus, provisionedInstanceId: instanceId })
      .where(eq(orders.orderNumber, order.orderNumber));

    return NextResponse.json({
      status: "ok",
      simulated: result.simulated,
      provider: result.provider,
      message: result.message,
      orderNumber: order.orderNumber,
      orderStatus: finalStatus,
      paymentRef,
      server: instance,
    });
  } catch (error) {
    console.error("order pay error", error);
    return NextResponse.json(
      { status: "error", message: "Could not complete payment for this order." },
      { status: 500 }
    );
  }
}
