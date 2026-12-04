import { NextResponse } from "next/server";
import { db } from "@/db";
import { serverInstances } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { desc, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit, clientIpFromHeaders, rateLimitResponse } from "@/lib/rate-limit";
import { sendPowerAction, type PowerAction } from "@/lib/provisioning";
import { oneOfOrNull } from "@/lib/validate";

const POWER_ACTIONS: readonly PowerAction[] = ["start", "stop", "restart", "reinstall", "mitigate_ddos"];

export async function GET() {
  try {
    await ensureSeeded();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ status: "error", message: "Authentication required." }, { status: 401 });
    }
    const rows =
      user.role === "admin"
        ? await db.select().from(serverInstances).orderBy(desc(serverInstances.createdAt))
        : await db
            .select()
            .from(serverInstances)
            .where(eq(serverInstances.ownerEmail, user.email))
            .orderBy(desc(serverInstances.createdAt));
    return NextResponse.json({ status: "ok", servers: rows, viewer: { role: user.role } });
  } catch (error) {
    console.error("servers GET error", error);
    return NextResponse.json(
      { status: "error", message: "Failed to fetch servers." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await ensureSeeded();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ status: "error", message: "Authentication required." }, { status: 401 });
    }
    const ip = clientIpFromHeaders(request.headers);
    const rl = checkRateLimit(`servers:action:${user.id}:${ip}`, 20, 60);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

    const body = await request.json().catch(() => null);
    const instanceId = typeof body?.instanceId === "string" ? body.instanceId.slice(0, 120) : "";
    const action = oneOfOrNull(body?.action, POWER_ACTIONS);

    if (!instanceId || !action) {
      return NextResponse.json(
        { status: "error", message: "instanceId and a valid action are required." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(serverInstances)
      .where(eq(serverInstances.instanceId, instanceId));

    if (!existing) {
      return NextResponse.json(
        { status: "error", message: "Server instance not found." },
        { status: 404 }
      );
    }

    // RBAC: owners can act on their own servers; admins can act on any.
    if (user.role !== "admin" && existing.ownerEmail !== user.email) {
      return NextResponse.json(
        { status: "error", message: "You do not own this server instance." },
        { status: 403 }
      );
    }

    const result = await sendPowerAction(
      {
        instanceId: existing.instanceId,
        category: existing.category,
        provider: existing.provider,
        providerRef: existing.providerRef,
      },
      action
    );

    if (!result.ok) {
      return NextResponse.json(
        { status: "error", message: result.message, simulated: false, provider: result.provider },
        { status: 409 }
      );
    }

    const [updated] = await db
      .update(serverInstances)
      .set({
        status: result.resultingStatus ?? existing.status,
        cpuLoadPercent:
          result.resultingStatus === "stopped" ? 0 : Math.max(existing.cpuLoadPercent, 12),
        ramUsedPercent:
          result.resultingStatus === "stopped" ? 0 : Math.max(existing.ramUsedPercent, 18),
        ddosMitigationPps:
          action === "mitigate_ddos" && result.simulated
            ? Math.floor(150000 + Math.random() * 200000)
            : result.resultingStatus === "stopped"
              ? 0
              : existing.ddosMitigationPps,
      })
      .where(eq(serverInstances.instanceId, instanceId))
      .returning();

    return NextResponse.json({
      status: "ok",
      server: updated,
      simulated: result.simulated,
      provider: result.provider,
      message: result.message,
    });
  } catch (error) {
    console.error("servers PATCH error", error);
    return NextResponse.json(
      { status: "error", message: "Failed to update server." },
      { status: 500 }
    );
  }
}
