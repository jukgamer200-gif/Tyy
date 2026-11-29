import { NextResponse } from "next/server";
import { db } from "@/db";
import { serverInstances, supportTickets } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { desc, eq } from "drizzle-orm";
import { randomBytes } from "crypto";
import { getSessionUser } from "@/lib/auth";
import { asString, oneOf } from "@/lib/validate";
import { checkRateLimit, clientIpFromHeaders, rateLimitResponse } from "@/lib/rate-limit";

const DEPARTMENTS = ["Technical Support", "Billing & Sales", "DDoS / Network NOC"] as const;
const PRIORITIES = ["Low", "Medium", "High"] as const;
const TICKET_MAX_MESSAGE = 4000;

const nowUtc = () => new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";

export async function GET() {
  try {
    await ensureSeeded();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ status: "error", message: "Authentication required." }, { status: 401 });
    }
    const rows =
      user.role === "admin"
        ? await db.select().from(supportTickets).orderBy(desc(supportTickets.createdAt))
        : await db
            .select()
            .from(supportTickets)
            .where(eq(supportTickets.customerEmail, user.email))
            .orderBy(desc(supportTickets.createdAt));
    return NextResponse.json({ status: "ok", tickets: rows });
  } catch (error) {
    console.error("tickets GET error", error);
    return NextResponse.json(
      { status: "error", message: "Failed to load tickets." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ status: "error", message: "Authentication required." }, { status: 401 });
    }
    const ip = clientIpFromHeaders(request.headers);
    const rl = checkRateLimit(`tickets:create:${user.id}:${ip}`, 10, 60);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

    const body = await request.json().catch(() => null);
    const subject = asString(body?.subject, 200);
    const message = asString(body?.message, TICKET_MAX_MESSAGE);
    const department = oneOf(body?.department, DEPARTMENTS, "Technical Support");
    const priority = oneOf(body?.priority, PRIORITIES, "Medium");
    const instanceId = asString(body?.instanceId, 120) || null;

    if (!subject || subject.length < 4 || !message) {
      return NextResponse.json(
        { status: "error", message: "A subject (min 4 characters) and a message are required." },
        { status: 400 }
      );
    }

    // If tied to a server, the server must exist and belong to the user (or the user is admin).
    if (instanceId) {
      const [server] = await db
        .select({ ownerEmail: serverInstances.ownerEmail })
        .from(serverInstances)
        .where(eq(serverInstances.instanceId, instanceId))
        .limit(1);
      if (!server) {
        return NextResponse.json({ status: "error", message: "Linked server not found." }, { status: 400 });
      }
      if (user.role !== "admin" && server.ownerEmail !== user.email) {
        return NextResponse.json(
          { status: "error", message: "You can only link tickets to your own servers." },
          { status: 403 }
        );
      }
    }

    const ticketNumber = `TKT-${randomBytes(3).toString("hex").toUpperCase()}`;
    const nowStr = nowUtc();

    const [created] = await db
      .insert(supportTickets)
      .values({
        ticketNumber,
        subject,
        department,
        priority,
        status: "Open",
        customerEmail: user.email,
        instanceId,
        messages: [
          { sender: "user", author: user.name, text: message, timestamp: nowStr },
          {
            sender: "support",
            author: "RexaCloud Support (automated acknowledgement)",
            text: `Ticket ${ticketNumber} received and routed to ${department}. An engineer will review it shortly; no changes are applied automatically.`,
            timestamp: nowStr,
          },
        ],
      })
      .returning();

    return NextResponse.json({ status: "ok", ticket: created }, { status: 201 });
  } catch (error) {
    console.error("tickets POST error", error);
    return NextResponse.json(
      { status: "error", message: "Failed to create ticket." },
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
    const rl = checkRateLimit(`tickets:reply:${user.id}:${ip}`, 20, 60);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

    const body = await request.json().catch(() => null);
    const ticketNumber = asString(body?.ticketNumber, 40);
    const replyText = asString(body?.replyText, TICKET_MAX_MESSAGE);
    const asSupport = body?.asSupport === true;

    if (!ticketNumber || !replyText) {
      return NextResponse.json(
        { status: "error", message: "ticketNumber and replyText are required." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.ticketNumber, ticketNumber))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ status: "error", message: "Ticket not found." }, { status: 404 });
    }

    const isOwner = existing.customerEmail === user.email;
    const isAdmin = user.role === "admin";

    // Only admins may reply on behalf of support; customers reply only to their own tickets.
    if (asSupport ? !isAdmin : !isOwner && !isAdmin) {
      return NextResponse.json(
        { status: "error", message: "You do not have permission to reply to this ticket." },
        { status: 403 }
      );
    }

    const nowStr = nowUtc();
    const nextMessages = [
      ...existing.messages,
      {
        sender: (asSupport ? "support" : "user") as "support" | "user",
        author: asSupport ? `${user.name} (RexaCloud Support)` : user.name,
        text: replyText,
        timestamp: nowStr,
      },
    ];

    const [updated] = await db
      .update(supportTickets)
      .set({ messages: nextMessages, status: asSupport ? "Answered" : "Open" })
      .where(eq(supportTickets.ticketNumber, ticketNumber))
      .returning();

    return NextResponse.json({ status: "ok", ticket: updated });
  } catch (error) {
    console.error("tickets PATCH error", error);
    return NextResponse.json(
      { status: "error", message: "Failed to update ticket." },
      { status: 500 }
    );
  }
}
