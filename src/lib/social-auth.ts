import { randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import { db } from "./db";
export async function identityUser(
  provider: string,
  subject: string,
  email?: string | null,
  name?: string | null,
  phone?: string,
) {
  const identity = await db.loginIdentity.findUnique({
    where: { provider_subject: { provider, subject } },
    include: { user: true },
  });
  if (identity) return identity.user.active ? identity.user : null;
  // Existing accounts must sign in with their established method; do not silently link identities by email.
  if (
    email &&
    (await db.user.findUnique({ where: { email: email.toLowerCase() } }))
  )
    return null;
  const passwordHash = await hash(randomBytes(48).toString("base64url"), 12);
  return db.user.create({
    data: {
      name: name || "Customer",
      email: email?.toLowerCase() || `${crypto.randomUUID()}@accounts.invalid`,
      passwordHash,
      role: "CUSTOMER",
      phone,
      emailVerified: email ? new Date() : null,
      identities: { create: { provider, subject } },
    },
  });
}
