import { describe, it, expect } from "vitest";
import { can, transitions, roles } from "../src/lib/permissions";
import {
  bookingSchema,
  registrationSchema,
  invoiceAmounts,
} from "../src/lib/validation";
import { verifySignature } from "../src/lib/payments";
import { createHmac } from "node:crypto";
describe("server permission matrix", () => {
  it.each(roles.filter((r) => !["ADMIN", "SUPER_ADMIN"].includes(r)))(
    "%s cannot administer employees",
    (role) => expect(can(role, "employees")).toBe(false),
  );
  it("separates finance, fleet, support and operations", () => {
    expect(can("ACCOUNTANT", "payments")).toBe(true);
    expect(can("ACCOUNTANT", "drivers")).toBe(false);
    expect(can("FLEET_MANAGER", "vehicles")).toBe(true);
    expect(can("CUSTOMER", "vehicles")).toBe(false);
    expect(can("DRIVER", "invoices")).toBe(false);
    expect(can("SUPPORT_AGENT", "support")).toBe(true);
  });
  it("restricts settings to super administrators", () => {
    expect(can("ADMIN", "settings")).toBe(false);
    expect(can("SUPER_ADMIN", "settings")).toBe(true);
  });
});
describe("booking lifecycle", () => {
  it("requires confirmation before vehicle assignment", () =>
    expect(transitions.PENDING).not.toContain("VEHICLE_ASSIGNED"));
  it("requires last-mile dispatch before completion", () => {
    expect(transitions.IN_TRANSIT).not.toContain("DELIVERED");
    expect(transitions.OUT_FOR_DELIVERY).toContain("DELIVERED");
  });
  it("keeps terminal states immutable", () => {
    expect(transitions.DELIVERED).toEqual([]);
    expect(transitions.CANCELLED).toEqual([]);
  });
  it("rejects incomplete booking details", () =>
    expect(
      bookingSchema.safeParse({ goods: "Boxes", weight: -1 }).success,
    ).toBe(false));
});
describe("registration", () => {
  it("rejects weak passwords", () =>
    expect(
      registrationSchema.safeParse({
        name: "A",
        email: "a@example.test",
        password: "short",
      }).success,
    ).toBe(false));
  it("strips role escalation fields", () => {
    const d = registrationSchema.parse({
      name: "A",
      email: "a@example.test",
      password: "LongPassword123",
      role: "SUPER_ADMIN",
    });
    expect(d).not.toHaveProperty("role");
  });
});
describe("invoice calculations", () => {
  it("applies discount before tax", () =>
    expect(invoiceAmounts(1000, 100, 18)).toEqual({
      subtotal: 1000,
      discount: 100,
      taxRate: 18,
      tax: 162,
      total: 1062,
    }));
  it("rounds to paise", () =>
    expect(invoiceAmounts(99.99, 0, 18).total).toBe(117.99));
  it("rejects negative taxable value", () =>
    expect(() => invoiceAmounts(100, 101, 18)).toThrow());
});
describe("payment signature verification", () => {
  const secret = "test-signature-secret";
  const payload = "order_123|pay_456";
  const sig = createHmac("sha256", secret).update(payload).digest("hex");
  it("accepts signed payload", () =>
    expect(verifySignature(payload, sig, secret)).toBe(true));
  it("rejects tampering", () =>
    expect(verifySignature(payload + "x", sig, secret)).toBe(false));
  it("rejects malformed signatures without crashing", () =>
    expect(verifySignature(payload, "not-hex", secret)).toBe(false));
});
