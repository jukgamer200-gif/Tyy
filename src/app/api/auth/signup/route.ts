import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  createSession,
  hashPassword,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { checkRateLimit, clientIpFromHeaders, rateLimitResponse } from "@/lib/rate-limit";
import { asString, isEmail, isStrongEnoughPassword } from "@/lib/validate";
import { ensureSeeded } from "@/lib/seed";

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const ip = clientIpFromHeaders(request.headers);
    const rl = checkRateLimit(`auth:signup:${ip}`, 10, 60);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

    const body = await request.json().catch(() => null);
    const name = asString(body?.name, 120);
    const email = asString(body?.email, 254).toLowerCase();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { status: "error", message: "Please tell us your name (min 2 characters)." },
        { status: 400 }
      );
    }
    if (!isEmail(email)) {
      return NextResponse.json(
        { status: "error", message: "Please provide a valid email address." },
        { status: 400 }
      );
    }
    if (!isStrongEnoughPassword(password)) {
      return NextResponse.json(
        { status: "error", message: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing) {
      return NextResponse.json(
        { status: "error", message: "An account with this email already exists. Try signing in." },
        { status: 409 }
      );
    }

    const [created] = await db
      .insert(users)
      .values({ email, passwordHash: hashPassword(password), name, role: "customer" })
      .returning({ id: users.id, email: users.email, name: users.name, role: users.role });

    const { token, expiresAt } = await createSession(created.id, {
      ip,
      userAgent: request.headers.get("user-agent"),
    });

    const res = NextResponse.json({ status: "ok", user: created }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
    return res;
  } catch (error) {
    console.error("signup error", error);
    return NextResponse.json(
      { status: "error", message: "Could not create your account. Please try again." },
      { status: 500 }
    );
  }
}
