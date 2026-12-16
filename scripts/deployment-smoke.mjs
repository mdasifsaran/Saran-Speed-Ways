import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

const scenarios = [
  {
    name: "missing database",
    port: 3101,
    env: {
      DATABASE_URL: "",
      VERCEL: "",
      NEXTAUTH_URL: "http://localhost:3101",
    },
  },
  {
    name: "unreachable database",
    port: 3102,
    env: {
      DATABASE_URL:
        "postgresql://test:test@127.0.0.1:1/unavailable?connect_timeout=1",
      VERCEL: "",
      NEXTAUTH_URL: "http://localhost:3102",
    },
  },
  {
    name: "Vercel with copied localhost URL",
    port: 3103,
    env: {
      DATABASE_URL: "",
      VERCEL: "1",
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "saran-speed-ways.vercel.app",
      VERCEL_URL: "preview-test.vercel.app",
      NEXTAUTH_URL: "http://localhost:3000",
    },
  },
];
for (const scenario of scenarios) {
  const child = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-p", String(scenario.port)],
    { env: { ...process.env, ...scenario.env }, stdio: "ignore" },
  );
  const base = `http://localhost:${scenario.port}`;
  try {
    let ready = false;
    for (let attempt = 0; attempt < 40; attempt++) {
      if (child.exitCode !== null)
        throw new Error(`${scenario.name}: server exited`);
      try {
        const response = await fetch(`${base}/icon.svg`);
        if (response.ok) {
          ready = true;
          break;
        }
      } catch {}
      await delay(250);
    }
    assert(ready, `${scenario.name}: server readiness timed out`);
    for (const path of [
      "/",
      "/about",
      "/fleet",
      "/network",
      "/services",
      "/contact",
      "/faq",
      "/blog",
      "/privacy",
    ]) {
      const response = await fetch(base + path),
        html = await response.text();
      assert.equal(response.status, 200, `${scenario.name}: ${path}`);
      assert(
        !html.includes("We couldn’t load this page."),
        `${scenario.name}: ${path} rendered error boundary`,
      );
      if (path === "/")
        assert(
          html.includes("Your business."),
          "Home page content must be present",
        );
    }
    assert.equal(
      (await fetch(`${base}/api/tracking/UNKNOWN`)).status,
      401,
      "Tracking must still require login",
    );
    assert.equal(
      (await fetch(`${base}/api/bookings`)).status,
      401,
      "Private data must stay protected",
    );
    if (scenario.env.VERCEL === "1") {
      const providers = await (
        await fetch(`${base}/api/auth/providers`)
      ).json();
      assert.equal(
        providers.credentials.callbackUrl,
        "https://saran-speed-ways.vercel.app/api/auth/callback/credentials",
      );
      assert.equal(
        providers.credentials.signinUrl,
        "https://saran-speed-ways.vercel.app/api/auth/signin/credentials",
      );
      assert.equal(
        (
          await fetch(`${base}/api/contact`, {
            method: "POST",
            headers: {
              Origin: "https://untrusted.example",
              "Content-Type": "application/json",
            },
            body: "{}",
          })
        ).status,
        403,
        "Untrusted origins must stay blocked",
      );
    }
    console.log(
      `PASS ${scenario.name}: public pages render; private data remains protected`,
    );
  } finally {
    if (child.exitCode === null) {
      const stopped = once(child, "exit");
      child.kill("SIGTERM");
      await stopped;
    }
  }
}
