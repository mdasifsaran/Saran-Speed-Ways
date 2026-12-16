import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.screenshot({
  path: "artifacts/redesign-home-desktop.png",
  fullPage: true,
});
const moving = await page
  .locator(".truck-body")
  .evaluate((el) => getComputedStyle(el).animationName);
await page.getByRole("button", { name: "Pause truck animation" }).click();
const paused = await page
  .locator(".truck-body")
  .evaluate((el) => getComputedStyle(el).animationPlayState);
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({
  path: "artifacts/redesign-home-mobile.png",
  fullPage: true,
});
const overflow = await page.evaluate(
  () => document.documentElement.scrollWidth > innerWidth,
);
await page.goto("http://localhost:3000/customer/login");
await page.getByRole("button", { name: /Continue with Google/ }).click();
await page.getByText(/Google sign-in is awaiting provider setup/).waitFor();
await page.screenshot({
  path: "artifacts/redesign-login-mobile.png",
  fullPage: true,
});
await page.emulateMedia({ reducedMotion: "reduce" });
const reduced = await page
  .locator(".truck-body")
  .evaluate((el) => getComputedStyle(el).animationName);
console.log(JSON.stringify({ errors, overflow, moving, paused, reduced }));
await browser.close();
