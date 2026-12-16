import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { randomBytes } from "node:crypto";
const db = new PrismaClient(),
  tag = `ui-${Date.now()}`,
  password = randomBytes(20).toString("hex"),
  number = `UI-${tag.toUpperCase()}`;
const customerEmail = `customer-${tag}@example.test`,
  adminEmail = `admin-${tag}@example.test`,
  staffEmail = `staff-${tag}@example.test`;
let customerId: string;
test.beforeAll(async () => {
  const passwordHash = await hash(password, 12);
  const customer = await db.user.create({
    data: {
      name: "Tracking UI customer",
      email: customerEmail,
      passwordHash,
      role: "CUSTOMER",
    },
  });
  customerId = customer.id;
  await db.user.create({
    data: {
      name: "UI Administrator",
      email: adminEmail,
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });
  await db.booking.create({
    data: {
      number,
      customerId,
      status: "IN_TRANSIT",
      pickupAddress: "Fixture pickup",
      pickupCity: "Delhi",
      pickupState: "Delhi",
      pickupPin: "110001",
      pickupContact: "Sender",
      pickupPhone: "9999999999",
      deliveryAddress: "Fixture destination",
      deliveryCity: "Jaipur",
      deliveryState: "Rajasthan",
      deliveryPin: "302001",
      deliveryContact: "Receiver",
      deliveryPhone: "9999999999",
      pickupDate: new Date("2027-01-01"),
      goods: "Test cartons",
      category: "General",
      packages: 2,
      weight: 100,
      declaredValue: 1000,
      service: "PTL",
      vehicleType: "Truck",
      shipment: {
        create: {
          lrNumber: number,
          tracking: {
            create: {
              status: "IN_TRANSIT",
              location: "Delhi hub",
              description: "Vehicle departed for Jaipur",
              updatedBy: "Test fixture",
            },
          },
        },
      },
    },
  });
});
test.afterAll(async () => {
  const users = (
    await db.user.findMany({
      where: { email: { in: [customerEmail, adminEmail, staffEmail] } },
      select: { id: true },
    })
  ).map((u) => u.id);
  await db.shipmentTracking.deleteMany({
    where: { shipment: { booking: { customerId } } },
  });
  await db.shipment.deleteMany({ where: { booking: { customerId } } });
  await db.booking.deleteMany({ where: { customerId } });
  await db.auditLog.deleteMany({ where: { userId: { in: users } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});
test("customer signs in to home tracking, preserves shared ID, and has no dashboard", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`/tracking?number=${number}`);
  await expect(page).toHaveURL(/\/login\?/);
  await page.getByLabel("Email address", { exact: true }).fill(customerEmail);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in securely" }).click();
  await expect(page).toHaveURL(
    new RegExp(`/\\?tracking=${number}#shipment-tracking`),
  );
  const result = page.getByLabel("Shipment tracking result");
  await expect(result).toBeVisible();
  await expect(result).toContainText(number);
  await expect(result).toContainText("Vehicle departed for Jaipur");
  await expect(page.locator(".sidebar")).toHaveCount(0);
  await page
    .locator("#shipment-tracking")
    .screenshot({ path: "artifacts/customer-home-tracking-desktop.png" });
  for (const width of [1440, 1280, 1024, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      `Signed-in layout at ${width}px`,
    ).toBe(true);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page
    .getByLabel("LR / Docket Number", { exact: true })
    .fill("NOT-MY-SHIPMENT");
  await page.locator(".shipment-entry-submit").click();
  await expect(page.locator("#shipment-entry-error")).toBeVisible();
  await expect(result).toHaveCount(0);
  await page.getByLabel("LR / Docket Number", { exact: true }).fill(number);
  await page.locator(".shipment-entry-submit").click();
  await expect(result).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .locator("#shipment-tracking")
    .screenshot({ path: "artifacts/customer-home-tracking-mobile.png" });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.goto("/customer/dashboard");
  await expect(page).toHaveURL(/\/#shipment-tracking$/);
  await expect(page.locator(".sidebar")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("admin UI creates an employee who reaches the role dashboard", async ({
  page,
  browser,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/admin/login");
  await page.getByLabel("Email address", { exact: true }).fill(adminEmail);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in securely" }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: "Employee access" }),
  ).toBeVisible();
  await page.screenshot({
    path: "artifacts/admin-dashboard-access.png",
    fullPage: true,
  });
  await page
    .getByRole("link", { name: /Employee access Create employee/ })
    .click();
  await page.getByLabel("Full name", { exact: true }).fill("UI Accountant");
  await page.getByLabel("Email address", { exact: true }).fill(staffEmail);
  await page
    .getByRole("combobox", { name: /^Role/ })
    .selectOption("ACCOUNTANT");
  await page
    .getByRole("button", { name: "Create account & generate credentials" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Login credentials" }),
  ).toBeVisible();
  const generated = await page.locator(".credential-card code").innerText();
  const staff = await browser.newContext(),
    staffPage = await staff.newPage();
  try {
    await staffPage.goto("http://localhost:3000/employee/login");
    await staffPage
      .getByLabel("Email address", { exact: true })
      .fill(staffEmail);
    await staffPage.getByLabel("Password", { exact: true }).fill(generated);
    await staffPage.getByRole("button", { name: "Sign in securely" }).click();
    await expect(staffPage).toHaveURL(/\/employee\/dashboard$/);
    await expect(
      staffPage
        .locator(".sidebar")
        .getByRole("link", { name: "Invoices", exact: true }),
    ).toBeVisible();
    await expect(
      staffPage
        .locator(".sidebar")
        .getByRole("link", { name: "Employees", exact: true }),
    ).toHaveCount(0);
    await staffPage.screenshot({
      path: "artifacts/employee-accountant-dashboard.png",
      fullPage: true,
    });
  } finally {
    await staff.close();
  }
  expect(errors).toEqual([]);
});
