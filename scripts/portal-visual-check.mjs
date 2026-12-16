import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://localhost:3000/admin/login");
await page.getByLabel("Email address").fill(process.env.ADMIN_EMAIL);
await page
  .getByLabel("Password", { exact: true })
  .fill(process.env.ADMIN_PASSWORD);
await page.getByRole("button", { name: "Sign in securely" }).click();
await page.waitForURL("**/admin/dashboard");
await page.getByRole("heading", { name: /Welcome back/ }).waitFor();
await page.screenshot({ path: "artifacts/admin-desktop.png", fullPage: true });
await page.goto("http://localhost:3000/admin/bookings/new");
await page.getByLabel("Customer Id").waitFor();
await page.screenshot({
  path: "artifacts/booking-desktop.png",
  fullPage: true,
});
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://localhost:3000/admin/dashboard");
await page.getByRole("heading", { name: /Welcome back/ }).waitFor();
await page.screenshot({ path: "artifacts/admin-mobile.png", fullPage: true });
const overflow = await page.evaluate(
  () => document.documentElement.scrollWidth > window.innerWidth,
);
console.log(
  JSON.stringify({
    errors,
    mobileHorizontalOverflow: overflow,
    portalLogin: "passed",
  }),
);
await browser.close();
