import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:3000");
  if (await page.locator(".topline a").count())
    throw new Error("Upper strip still has login");
  const login = page
    .locator("header .nav")
    .getByRole("link", { name: "Login", exact: true });
  await login.click();
  await page.waitForURL("**/login");
  await page.getByRole("heading", { name: "Welcome aboard." }).waitFor();
  await page.goto("http://localhost:3000");
  await page
    .locator("header .nav")
    .getByRole("link", { name: "Enquiry", exact: true })
    .click();
  await page.waitForURL("**/contact#enquiry");
  await page.getByRole("heading", { name: "Send an enquiry" }).waitFor();
  await page.getByRole("button", { name: "Send enquiry" }).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://localhost:3000");
  await page.getByLabel("Open navigation").click();
  await page
    .locator(".mobile-menu")
    .getByRole("link", { name: "Enquiry", exact: true })
    .click();
  await page.waitForURL("**/contact#enquiry");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  await page.goto("http://localhost:3000");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page
    .locator("header")
    .screenshot({ path: "artifacts/header-updated.png" });
  if (errors.length || overflow)
    throw new Error(JSON.stringify({ errors, overflow }));
  console.log(
    JSON.stringify({
      loginPage: "passed",
      publicEnquiry: "passed",
      mobileNavigation: "passed",
      overflow,
      errors,
    }),
  );
} finally {
  await browser.close();
}
