import { describe, it, expect, vi, beforeEach } from "vitest";
import { portalBase, portalAllowed } from "../src/lib/portal";
import { phoneSchema, phoneConfigured } from "../src/lib/phone-auth";
import { trackingReturnPath, loginDestination } from "../src/lib/login-return";
describe("tracking login return", () => {
  it("preserves the shipment number after login", () => {
    expect(trackingReturnPath("/tracking?number=LR-123")).toBe(
      "/?tracking=LR-123#shipment-tracking",
    );
    expect(trackingReturnPath("/tracking")).toBe("/#shipment-tracking");
  });
  it("sends customers home and staff to their authorized dashboard", () => {
    expect(loginDestination("CUSTOMER", "/admin/dashboard")).toBe(
      "/#shipment-tracking",
    );
    expect(loginDestination("CUSTOMER", "/tracking?number=LR-7")).toBe(
      "/?tracking=LR-7#shipment-tracking",
    );
    expect(loginDestination("ADMIN", "/tracking?number=LR-7")).toBe(
      "/admin/dashboard",
    );
    expect(loginDestination("ACCOUNTANT")).toBe("/employee/dashboard");
    expect(portalAllowed("CUSTOMER", "customer")).toBe(false);
  });
  it("keeps native customers in the app without changing staff permissions", () => {
    expect(loginDestination("CUSTOMER", "/app/tracking?tracking=LR-42")).toBe(
      "/app/tracking?tracking=LR-42",
    );
    expect(loginDestination("ADMIN", "/app/tracking")).toBe("/admin/dashboard");
    expect(loginDestination("DRIVER", "/app/tracking")).toBe(
      "/employee/dashboard",
    );
    expect(trackingReturnPath("/app/tracking/../admin")).toBeUndefined();
    expect(
      trackingReturnPath(
        "/app/tracking?tracking=LR-42&next=https://evil.example",
      ),
    ).toBe("/app/tracking?tracking=LR-42");
  });
  it("rejects external or unrelated return destinations", () => {
    for (const path of [
      "https://untrusted.example",
      "//untrusted.example",
      "/\\untrusted.example",
      "/admin",
      "/tracking/../admin",
      "javascript:alert(1)",
    ]) {
      expect(trackingReturnPath(path)).toBeUndefined();
    }
  });
});
const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  findUser: vi.fn(),
  create: vi.fn(),
}));
vi.mock("../src/lib/db", () => ({
  db: {
    loginIdentity: { findUnique: mocks.identity },
    user: { findUnique: mocks.findUser, create: mocks.create },
  },
}));
vi.mock("bcryptjs", () => ({ hash: vi.fn(async () => "test-hash") }));
import { identityUser } from "../src/lib/social-auth";
describe("portal separation", () => {
  it("routes each role to its own portal", () => {
    expect(portalBase("CUSTOMER")).toBe("/");
    expect(portalBase("SUPER_ADMIN")).toBe("/admin");
    expect(portalBase("ADMIN")).toBe("/admin");
    expect(portalBase("DRIVER")).toBe("/employee");
  });
  it("rejects customers and employees from the admin shell", () => {
    expect(portalAllowed("CUSTOMER", "admin")).toBe(false);
    expect(portalAllowed("ACCOUNTANT", "customer")).toBe(false);
    expect(portalAllowed("ADMIN", "admin")).toBe(true);
  });
});
describe("customer identity safety", () => {
  beforeEach(() => vi.clearAllMocks());
  it("does not link a new provider to an existing email account", async () => {
    mocks.identity.mockResolvedValue(null);
    mocks.findUser.mockResolvedValue({ id: "existing" });
    expect(
      await identityUser("google", "new-sub", "owner@example.test"),
    ).toBeNull();
    expect(mocks.create).not.toHaveBeenCalled();
  });
  it("rejects disabled identities", async () => {
    mocks.identity.mockResolvedValue({ user: { id: "u", active: false } });
    expect(await identityUser("apple", "sub")).toBeNull();
  });
  it("uses the persisted provider subject", async () => {
    mocks.identity.mockResolvedValue({ user: { id: "known", active: true } });
    expect(
      (await identityUser("google", "sub", "changed@example.test"))?.id,
    ).toBe("known");
    expect(mocks.create).not.toHaveBeenCalled();
  });
  it("creates customer-only identities", async () => {
    mocks.identity.mockResolvedValue(null);
    mocks.findUser.mockResolvedValue(null);
    mocks.create.mockResolvedValue({ id: "new", active: true });
    await identityUser("google", "sub", "new@example.test", "Customer");
    expect(mocks.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        role: "CUSTOMER",
        identities: { create: { provider: "google", subject: "sub" } },
      }),
    });
  });
  it("requires international phone formatting", () => {
    expect(phoneSchema.safeParse("+919876543210").success).toBe(true);
    expect(phoneSchema.safeParse("9876543210").success).toBe(false);
  });
  it("keeps SMS login unavailable without all provider credentials", () => {
    vi.stubEnv("TWILIO_ACCOUNT_SID", "");
    expect(phoneConfigured()).toBe(false);
    vi.unstubAllEnvs();
  });
});
