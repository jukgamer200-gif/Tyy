import { NextResponse } from "next/server";
import { db } from "@/db";
import { auditLogs, orders, payments } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { checkRateLimit, clientIpFromHeaders, rateLimitResponse } from "@/lib/rate-limit";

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
    const rl = checkRateLimit(`orders:cancel:${user.id}:${ip}`, 10, 60);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

    const { orderNumber } = await context.params;
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber.slice(0, 40)))
      .limit(1);

    if (!order) {
      return NextResponse.json({ status: "error", message: "Order not found." }, { status: 404 });
    }
    if (user.role !== "admin" && order.customerEmail !== user.email) {
      return NextResponse.json({ status: "error", message: "You do not own this order." }, { status: 403 });
    }
    if (order.status !== "pending_payment") {
      return NextResponse.json(
        { status: "error", message: `Only unpaid orders can be cancelled (current: ${order.status}).` },
        { status: 409 }
      );
    }

    await db.update(orders).set({ status: "cancelled" }).where(eq(orders.orderNumber, order.orderNumber));
    await db
      .update(payments)
      .set({ status: "failed", providerRef: "cancelled-before-payment" })
      .where(and(eq(payments.orderNumber, order.orderNumber), eq(payments.status, "pending")));
    await db.insert(auditLogs).values({
      actorEmail: user.email,
      action: "order.cancelled",
      target: order.orderNumber,
      detailsJson: { planCode: order.planCode, totalAmount: order.totalAmount },
    });

    return NextResponse.json({ status: "ok", orderNumber: order.orderNumber, orderStatus: "cancelled" });
  } catch (error) {
    console.error("order cancel error", error);
    return NextResponse.json(
      { status: "error", message: "Could not cancel this order." },
      { status: 500 }
    );
  }
}
