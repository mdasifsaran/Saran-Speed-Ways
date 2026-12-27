import { describe, expect, it } from "vitest";
import { isAllowedOrigin } from "../src/lib/request-origin";
const env = {
  NODE_ENV: "production",
  NEXTAUTH_URL: "https://transport.example",
  VERCEL: "1",
  VERCEL_URL: "release-123.vercel.app",
  VERCEL_PROJECT_PRODUCTION_URL: "transport.vercel.app",
} as NodeJS.ProcessEnv;
const request = (
  origin?: string,
  url = "https://transport.example/api/contact",
  headers = {},
) =>
  new Request(url, {
    method: "POST",
    headers: { ...(origin ? { origin } : {}), ...headers },
  });
describe("form request origins", () => {
  it.each(["https://saranspeedways.in", "https://www.saranspeedways.in"])(
    "accepts the public domain %s with stale hosting configuration",
    (origin) => {
      const req = request(origin, `${origin}/api/contact`);
      expect(
        isAllowedOrigin(req, {
          NODE_ENV: "production",
          NEXTAUTH_URL: "https://saran-speed-ways.vercel.app",
        }),
      ).toBe(true);
      expect(
        isAllowedOrigin(req, {
          NODE_ENV: "production",
          NEXTAUTH_URL: "http://localhost:3000",
        }),
      ).toBe(true);
      expect(isAllowedOrigin(req, { NODE_ENV: "production" })).toBe(true);
    },
  );
  it.each([
    "https://saranspeedways.in.evil.example",
    "https://evil-saranspeedways.in",
    "https://other.saranspeedways.in",
    "http://saranspeedways.in",
    "https://saranspeedways.in:8443",
    "https://saranspeedways.in@evil.example",
  ])("does not extend trust to a lookalike origin %s", (origin) => {
    expect(isAllowedOrigin(request(origin), env)).toBe(false);
  });
  it.each([
    "https://transport.example",
    "https://transport.vercel.app",
    "https://release-123.vercel.app",
  ])("accepts configured deployment %s", (origin) => {
    expect(isAllowedOrigin(request(origin), env)).toBe(true);
  });
  it("supports explicitly configured custom domain aliases", () => {
    expect(
      isAllowedOrigin(request("https://www.transport.example"), {
        ...env,
        ALLOWED_ORIGINS:
          " https://www.transport.example, https://other.example ",
      }),
    ).toBe(true);
  });
  it.each([
    undefined,
    "null",
    "https://evil.example",
    "https://transport.example.evil.test",
    "https://random.vercel.app",
    "http://transport.example",
    "https://transport.example/path",
    "https://user:pass@transport.example",
  ])("rejects untrusted or malformed origin %s", (origin) => {
    expect(isAllowedOrigin(request(origin), env)).toBe(false);
  });
  it("does not trust spoofed host or forwarded host headers", () => {
    expect(
      isAllowedOrigin(
        request("https://evil.example", "https://evil.example/api/contact", {
          host: "evil.example",
          "x-forwarded-host": "evil.example",
          "sec-fetch-site": "same-origin",
        }),
        env,
      ),
    ).toBe(false);
  });
  it("supports same-origin local and LAN requests only during development", () => {
    for (const origin of [
      "http://localhost:3001",
      "http://127.0.0.1:3000",
      "http://192.168.1.58:3000",
    ]) {
      const req = request(origin, `${origin}/api/contact`);
      expect(isAllowedOrigin(req, { NODE_ENV: "development" })).toBe(true);
      expect(isAllowedOrigin(req, env)).toBe(false);
    }
    expect(
      isAllowedOrigin(
        request("https://evil.example", "https://evil.example/api/contact"),
        { NODE_ENV: "development" },
      ),
    ).toBe(false);
  });
  it("handles Next dev normalizing a LAN request URL to localhost", () => {
    const req = request(
      "http://192.168.1.58:3000",
      "http://localhost:3000/api/contact",
      { host: "192.168.1.58:3000" },
    );
    expect(isAllowedOrigin(req, { NODE_ENV: "development" })).toBe(true);
    expect(isAllowedOrigin(req, env)).toBe(false);
    expect(
      isAllowedOrigin(
        request("http://127.0.0.1:3000", "http://localhost:3000/api/contact", {
          host: "evil.example",
        }),
        { NODE_ENV: "development" },
      ),
    ).toBe(false);
  });
});
