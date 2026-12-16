import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";

// API-only smoke test. Never prints credentials and only removes its own fixture.
const origin = process.env.NEXTAUTH_URL;
if (!origin || new URL(origin).hostname !== "localhost")
  throw new Error("Run against localhost with the private .env loaded.");
if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD)
  throw new Error("Administrator configuration is missing.");
const db = new PrismaClient();
const email = `people-smoke-${randomUUID()}@example.test`;
let employeeId;
function client() {
  const cookies = new Map();
  return async (path, init = {}) => {
    const response = await fetch(origin + path, {
      ...init,
      redirect: "manual",
      headers: {
        Origin: origin,
        Cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join("; "),
        ...init.headers,
      },
    });
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(";", 1)[0];
      const pos = pair.indexOf("=");
      cookies.set(pair.slice(0, pos), pair.slice(pos + 1));
    }
    return response;
  };
}
async function login(email, password) {
  const request = client();
  const { csrfToken } = await (await request("/api/auth/csrf")).json();
  await request("/api/auth/callback/credentials", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ email, password, csrfToken, json: "true" }),
  });
  return request;
}
const json = (body, method = "POST") => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
try {
  const admin = await login(
    process.env.ADMIN_EMAIL,
    process.env.ADMIN_PASSWORD,
  );
  assert.equal(
    (await admin("/api/employees")).status,
    200,
    "Admin login failed",
  );
  const page = await admin("/admin/employees");
  assert.equal(page.status, 200);
  assert.ok((await page.text()).includes("People and Sharing"));
  const created = await admin(
    "/api/employees",
    json({ name: "People smoke fixture", email, role: "BOOKING_EXECUTIVE" }),
  );
  assert.equal(created.status, 201, "Account creation failed");
  const account = await created.json();
  employeeId = account.id;
  assert.ok(account.password.length >= 20);
  assert.equal(account.loginPath, "/employee/login");
  assert.match(created.headers.get("cache-control"), /no-store/);
  const employee = await login(email, account.password);
  assert.equal(
    (await employee("/employee/profile")).status,
    200,
    "Employee login failed",
  );
  assert.equal(
    (await employee("/api/employees")).status,
    403,
    "Employee can list people",
  );
  assert.equal(
    (
      await employee(
        "/api/employees",
        json({
          name: "Forbidden",
          email: "forbidden@example.test",
          role: "ADMIN",
        }),
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await admin(
        "/api/employees",
        json({ name: "Duplicate", email, role: "BOOKING_EXECUTIVE" }),
      )
    ).status,
    409,
  );
  const reset = await admin(
    "/api/users/reset-password",
    json({ id: employeeId }),
  );
  assert.equal(reset.status, 200);
  const replacement = await reset.json();
  assert.notEqual(replacement.password, account.password);
  assert.equal(
    (await employee("/api/employees")).status,
    401,
    "Old session survived reset",
  );
  const oldLogin = await login(email, account.password);
  assert.equal(
    (await oldLogin("/api/employees")).status,
    401,
    "Old password still works",
  );
  const renewed = await login(email, replacement.password);
  assert.equal((await renewed("/employee/profile")).status, 200);
  const deactivated = await admin(
    "/api/users",
    json({ id: employeeId, active: false }, "PATCH"),
  );
  assert.equal(deactivated.status, 200);
  assert.equal(
    (await renewed("/api/employees")).status,
    401,
    "Deactivated session still works",
  );
  console.log(
    "PASS: admin login, People and Sharing, create, duplicate rejection, employee restrictions, reset, session revocation and deactivation.",
  );
} finally {
  const fixture = await db.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (fixture) {
    await db.auditLog.deleteMany({
      where: { entityId: fixture.id, entity: "users" },
    });
    await db.user.delete({ where: { id: fixture.id } });
  }
  await db.rateLimit.deleteMany({ where: { key: `login:${email}` } });
  await db.$disconnect();
}
