import { db } from "./db";
import { NextResponse } from "next/server";
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function limit(key: string, max = 30) {
  const now = new Date();
  await db.rateLimit.deleteMany({ where: { key, expiresAt: { lt: now } } });
  const row = await db.rateLimit.upsert({
    where: { key },
    create: { key, count: 1, expiresAt: new Date(Date.now() + 900000) },
    update: { count: { increment: 1 } },
  });
  if (row.count > max)
    throw new HttpError(
      429,
      "Too many attempts. Please try again in 15 minutes.",
    );
}
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || origin !== new URL(process.env.NEXTAUTH_URL ?? req.url).origin)
    throw new HttpError(403, "Invalid request origin");
}
export function apiError(e: unknown) {
  if (e instanceof HttpError)
    return NextResponse.json({ error: e.message }, { status: e.status });
  if (e instanceof Error && e.name === "ZodError")
    return NextResponse.json(
      { error: "Please check the required fields and their values." },
      { status: 400 },
    );
  console.error(e instanceof Error ? e.name : "Request failed");
  return NextResponse.json(
    { error: "Request could not be completed. Check your data and try again." },
    { status: 500 },
  );
}
