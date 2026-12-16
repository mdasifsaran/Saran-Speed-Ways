import { chromium } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { randomBytes } from "node:crypto";
const db = new PrismaClient(),
  email = `employee-ui-${Date.now()}@example.test`,
  password = randomBytes(24).toString("base64url");
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  });
  const page = await browser.newPage();
  await page.goto("http://localhost:3000/admin/login");
  await page.getByLabel("Email address").fill(process.env.ADMIN_EMAIL);
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in securely" }).click();
  await page.waitForURL("**/admin/dashboard");
  await page.goto("http://localhost:3000/admin/employees/new");
  await page.getByLabel("Name", { exact: true }).fill("TEST UI Accountant");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Role").selectOption("ACCOUNTANT");
  await page.getByRole("button", { name: "Save record" }).click();
  await page.getByText(/Account created. Sign in at/).waitFor();
  const employee = await browser.newPage();
  await employee.goto("http://localhost:3000/employee/login");
  await employee.getByLabel("Email address").fill(email);
  await employee.getByLabel("Password", { exact: true }).fill(password);
  await employee.getByRole("button", { name: "Sign in securely" }).click();
  await employee.waitForURL("**/employee/dashboard");
  await employee.getByRole("heading", { name: /Welcome back/ }).waitFor();
  await employee.screenshot({
    path: "artifacts/employee-desktop.png",
    fullPage: true,
  });
  if (
    await employee.getByRole("link", { name: "Employees", exact: true }).count()
  )
    throw new Error("Employee received administrator navigation");
  console.log(
    "Admin created employee account without branch; employee signed in to a restricted employee portal.",
  );
} finally {
  await browser?.close();
  await db.user.deleteMany({ where: { email } });
  await db.$disconnect();
}
