import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  upsert: vi.fn(),
  deleteMany: vi.fn(),
}));
vi.mock("../src/lib/db", () => ({
  db: {
    contactEnquiry: { create: mocks.create },
    rateLimit: { upsert: mocks.upsert, deleteMany: mocks.deleteMany },
  },
}));
import { POST } from "../src/app/api/contact/route";

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXTAUTH_URL", "https://saran-speed-ways.vercel.app");
  vi.stubEnv("VERCEL", "");
  vi.stubEnv("ALLOWED_ORIGINS", "");
  mocks.upsert.mockResolvedValue({ count: 1 });
  mocks.create.mockResolvedValue({ id: "test-enquiry" });
});
afterEach(() => vi.unstubAllEnvs());

function enquiry(origin: string) {
  return new Request("https://saranspeedways.in/api/contact", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test customer",
      email: "test@example.test",
      phone: "9999999999",
      subject: "Warehousing & logistics",
      message: "Please provide storage and transport details.",
    }),
  });
}
describe("production contact enquiry origins", () => {
  it.each(["https://saranspeedways.in", "https://www.saranspeedways.in"])(
    "saves an enquiry from %s despite the old auth URL",
    async (origin) => {
      const response = await POST(enquiry(origin));
      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({
        message: "Thank you. Your enquiry has been received.",
      });
      expect(mocks.create).toHaveBeenCalledOnce();
    },
  );
  it("blocks an unrelated website before rate limiting or saving", async () => {
    const response = await POST(enquiry("https://evil.example"));
    expect(response.status).toBe(403);
    expect(mocks.upsert).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
  });
});
