import { afterEach, describe, expect, it, vi } from "vitest";
import { configureAuthOrigin, siteUrl } from "../src/lib/site-url";
afterEach(() => vi.unstubAllEnvs());
describe("production site origin", () => {
  it("replaces a copied localhost setting with the stable Vercel production domain", () => {
    expect(
      siteUrl({
        NEXTAUTH_URL: "http://localhost:3000",
        VERCEL: "1",
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "saran-speed-ways.vercel.app",
        VERCEL_URL: "deployment-123.vercel.app",
      }),
    ).toBe("https://saran-speed-ways.vercel.app");
  });
  it("uses the actual preview deployment rather than the production domain", () => {
    expect(
      siteUrl({
        VERCEL: "1",
        VERCEL_ENV: "preview",
        VERCEL_PROJECT_PRODUCTION_URL: "saran-speed-ways.vercel.app",
        VERCEL_URL: "preview-123.vercel.app",
      }),
    ).toBe("https://preview-123.vercel.app");
  });
  it("preserves an explicitly configured custom domain", () => {
    expect(
      siteUrl({
        NEXTAUTH_URL: "https://logistics.example/",
        VERCEL: "1",
        VERCEL_URL: "other.vercel.app",
      }),
    ).toBe("https://logistics.example");
  });
  it("keeps local development and self-hosted origins unchanged", () => {
    expect(siteUrl({ NEXTAUTH_URL: "http://localhost:4000" })).toBe(
      "http://localhost:4000",
    );
    expect(siteUrl({ NEXTAUTH_URL: "https://logistics.example" })).toBe(
      "https://logistics.example",
    );
  });
  it("does not accept non-HTTP or credential-bearing configured URLs", () => {
    expect(
      siteUrl({
        NEXTAUTH_URL: "javascript:alert(1)",
        VERCEL: "1",
        VERCEL_URL: "site.vercel.app",
      }),
    ).toBe("https://site.vercel.app");
    expect(
      siteUrl({
        NEXTAUTH_URL: "https://user:password@example.test",
        VERCEL: "1",
        VERCEL_URL: "site.vercel.app",
      }),
    ).toBe("https://site.vercel.app");
  });
  it("configures NextAuth runtime URLs without changing local environment files", () => {
    vi.stubEnv("NEXTAUTH_URL", "http://localhost:3000");
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "site.vercel.app");
    configureAuthOrigin();
    expect(process.env.NEXTAUTH_URL).toBe("https://site.vercel.app");
  });
});
