import { configureAuthOrigin } from "./site-url";
import { getServerSession, type NextAuthOptions } from "next-auth";
import Google from "next-auth/providers/google";
import Apple from "next-auth/providers/apple";
import { phoneConfigured, phoneSchema, phoneVerification } from "./phone-auth";
import { identityUser } from "./social-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { db } from "./db";
import { limit } from "./security";
import { cache } from "react";
configureAuthOrigin();
export const authOptions: NextAuthOptions = {
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    ...(process.env.APPLE_CLIENT_ID && process.env.APPLE_CLIENT_SECRET
      ? [
          Apple({
            clientId: process.env.APPLE_CLIENT_ID,
            clientSecret: process.env.APPLE_CLIENT_SECRET,
          }),
        ]
      : []),
    ...(phoneConfigured()
      ? [
          Credentials({
            id: "phone",
            name: "Mobile OTP",
            credentials: { phone: { type: "tel" }, code: { type: "text" } },
            async authorize(c) {
              const parsed = phoneSchema.safeParse(c?.phone);
              if (!parsed.success || !c?.code || !/^\d{4,8}$/.test(c.code))
                return null;
              await limit("phone-check:" + parsed.data, 10);
              if (!(await phoneVerification(parsed.data, c.code))) return null;
              const u = await identityUser(
                "phone",
                parsed.data,
                null,
                null,
                parsed.data,
              );
              return u ? { id: u.id, name: u.name, email: u.email } : null;
            },
          }),
        ]
      : []),
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(c) {
        if (!c?.email || !c.password) return null;
        const email = c.email.toLowerCase().trim();
        await limit("login:" + email, 10);
        const user = await db.user.findUnique({ where: { email } });
        if (!user?.active || !(await compare(c.password, user.passwordHash)))
          return null;
        return { id: user.id, name: user.name, email: user.email };
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/login" },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.type !== "oauth") return true;
      const p = profile as { email_verified?: boolean | string } | undefined;
      if (p?.email_verified !== true && p?.email_verified !== "true")
        return false;
      const u = await identityUser(
        account.provider,
        account.providerAccountId,
        user.email,
        user.name,
      );
      if (!u) return false;
      user.id = u.id;
      user.name = u.name;
      user.email = u.email;
      return true;
    },
    async jwt({ token, user, account }) {
      if (user && account?.type === "oauth") {
        const identity = await db.loginIdentity.findUnique({
          where: {
            provider_subject: {
              provider: account.provider,
              subject: account.providerAccountId,
            },
          },
          include: { user: true },
        });
        if (!identity?.user.active) return { ...token, sub: undefined };
        user.id = identity.user.id;
      }
      if (user) {
        token.sub = user.id;
        token.sessionVersion = (
          await db.user.findUnique({
            where: { id: user.id },
            select: { sessionVersion: true },
          })
        )?.sessionVersion;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user)
        Object.assign(session.user, {
          id: token.sub,
          sessionVersion: token.sessionVersion,
        });
      return session;
    },
  },
};
// Deduplicate authorization within this render; every request still checks
// the current DB role, active status and session revocation.
export const currentUser = cache(async () => {
  const s = await getServerSession(authOptions);
  const id = (s?.user as { id?: string } | undefined)?.id;
  if (!id) return null;
  const u = await db.user.findFirst({
    where: { id, active: true },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      branchId: true,
      phone: true,
      company: true,
      gstin: true,
      sessionVersion: true,
    },
  });
  return u &&
    u.sessionVersion ===
      (s?.user as unknown as { sessionVersion: number }).sessionVersion
    ? u
    : null;
});
