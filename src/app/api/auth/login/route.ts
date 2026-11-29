import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  createSession,
  SESSION_COOKIE,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, clientIpFromHeaders, rateLimitResponse } from "@/lib/rate-limit";
import { asString } from "@/lib/validate";
import { ensureSeeded } from "@/lib/seed";

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const ip = clientIpFromHeaders(request.headers);
    const rl = checkRateLimit(`auth:login:${ip}`, 10, 60);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

    const body = await request.json().catch(() => null);
    const email = asString(body?.email, 254).toLowerCase();
    const password = typeof body?.password === "string" ? body.password : "";

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    // Uniform failure path — do not reveal whether the email exists
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { status: "error", message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const { token, expiresAt } = await createSession(user.id, {
      ip,
      userAgent: request.headers.get("user-agent"),
    });

    const res = NextResponse.json({
      status: "ok",
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
    return res;
  } catch (error) {
    console.error("login error", error);
    return NextResponse.json(
      { status: "error", message: "Could not sign you in. Please try again." },
      { status: 500 }
    );
  }
}
