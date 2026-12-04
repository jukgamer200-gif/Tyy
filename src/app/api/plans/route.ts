import { NextResponse } from "next/server";
import { db } from "@/db";
import { hostingPlans } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { eq } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const plans = category
      ? await db.select().from(hostingPlans).where(eq(hostingPlans.category, category))
      : await db.select().from(hostingPlans);

    return NextResponse.json({ status: "ok", plans });
  } catch (error) {
    return NextResponse.json(
      { status: "error", message: error instanceof Error ? error.message : "Failed to load plans" },
      { status: 500 }
    );
  }
}
