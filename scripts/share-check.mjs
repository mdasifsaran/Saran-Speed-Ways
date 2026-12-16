import { chromium } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { randomBytes } from "node:crypto";
const db = new PrismaClient();
const password = randomBytes(20).toString("hex");
let customer, booking, browser;
try {
  customer = await db.user.create({
    data: {
      name: "TEST sharing",
      email: `sharing-${Date.now()}@example.test`,
      passwordHash: await hash(password, 12),
      active: true,
    },
  });
  booking = await db.booking.create({
    data: {
      number: "SSW-TEST-SHARE-" + Date.now(),
      customerId: customer.id,
      status: "CONFIRMED",
      pickupAddress: "Test",
      pickupCity: "Delhi",
      pickupState: "Delhi",
      pickupPin: "110001",
      pickupContact: "TEST",
      pickupPhone: "9999999999",
      deliveryAddress: "Test",
      deliveryCity: "Jaipur",
      deliveryState: "Rajasthan",
      deliveryPin: "302001",
      deliveryContact: "TEST",
      deliveryPhone: "9999999999",
      pickupDate: new Date(),
      goods: "TEST sharing",
      category: "Test",
      packages: 1,
      weight: 1,
      declaredValue: 0,
      service: "PTL",
      vehicleType: "Truck",
      demo: true,
      shipment: {
        create: {
          lrNumber: "LR-TEST-SHARE-" + Date.now(),
          tracking: {
            create: {
              status: "CONFIRMED",
              location: "Delhi",
              description: "Sharing verification",
              updatedBy: customer.id,
            },
          },
        },
      },
    },
    include: { shipment: true },
  });
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  });
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  await context.addInitScript(() =>
    Object.defineProperty(navigator, "share", {
      value: undefined,
      configurable: true,
    }),
  );
  const page = await context.newPage();
  await page.goto("http://localhost:3000/admin/login");
  await page.getByLabel("Email address").fill(process.env.ADMIN_EMAIL);
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in securely" }).click();
  await page.waitForURL("**/admin/dashboard");
  await page.goto("http://localhost:3000/admin/bookings/" + booking.id);
  await page.getByRole("button", { name: "Share tracking" }).click();
  await page.getByText("Tracking link copied.").waitFor();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  if (!link.includes(booking.shipment.lrNumber))
    throw new Error("Incorrect tracking link");
  const publicPage = await browser.newPage();
  await publicPage.goto(link);
  await publicPage.waitForURL("**/login?**");
  if (await publicPage.getByText("Sharing verification").count())
    throw new Error("Anonymous tracking details exposed");
  await publicPage.getByLabel("Email address").fill(customer.email);
  await publicPage.getByLabel("Password", { exact: true }).fill(password);
  await publicPage.getByRole("button", { name: "Sign in securely" }).click();
  await publicPage.waitForURL("**/tracking?**");
  await publicPage.getByText("Sharing verification").waitFor();
  console.log(
    "Shared link requires login and returns the owner to their shipment.",
  );
} finally {
  await browser?.close();
  if (booking) {
    await db.shipmentTracking.deleteMany({
      where: { shipmentId: booking.shipment.id },
    });
    await db.shipment.delete({ where: { id: booking.shipment.id } });
    await db.booking.delete({ where: { id: booking.id } });
  }
  if (customer) await db.user.delete({ where: { id: customer.id } });
  await db.$disconnect();
}
