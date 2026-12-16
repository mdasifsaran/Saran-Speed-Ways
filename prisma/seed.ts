import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
const db = new PrismaClient();
async function main() {
  const email = process.env.ADMIN_EMAIL,
    password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12)
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) before seeding.",
    );
  await db.user.upsert({
    where: { email: email.toLowerCase() },
    create: {
      email: email.toLowerCase(),
      name: "System Administrator",
      passwordHash: await hash(password, 12),
      role: "SUPER_ADMIN",
    },
    update: {},
  });
  const questions = [
    [
      "How do I book transportation?",
      "Use the enquiry form to share pickup, delivery and goods details. Our operations team will prepare and confirm your booking.",
    ],
    [
      "How can I track my shipment?",
      "Sign in, then enter your LR number in the home page tracking section to view the latest recorded updates for your shipment.",
    ],
    [
      "Can I request a quotation first?",
      "Yes. Share your origin, destination, goods and weight through our enquiry form. Our team will prepare your quotation.",
    ],
  ];
  for (const [question, answer] of questions) {
    if (!(await db.fAQ.findFirst({ where: { question } })))
      await db.fAQ.create({ data: { question, answer } });
  }
  if (process.env.SEED_DEMO !== "true") return;
  const demoPassword = process.env.DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 12)
    throw new Error("Set DEMO_PASSWORD (12+ characters) for demo data.");
  const branch = await db.branch.upsert({
    where: { code: "DEMO-DEL" },
    create: {
      name: "DEMO Delhi Hub",
      code: "DEMO-DEL",
      address: "Demonstration warehouse address",
      city: "New Delhi",
      state: "Delhi",
      pin: "110001",
      phone: "0000000000",
    },
    update: {},
  });
  const customer = await db.user.upsert({
    where: { email: "customer@example.test" },
    create: {
      name: "Demo Customer",
      email: "customer@example.test",
      passwordHash: await hash(demoPassword, 12),
      company: "DEMO Trading",
      role: "CUSTOMER",
    },
    update: {},
  });
  await db.vehicle.upsert({
    where: { registration: "DEMO-TRUCK-01" },
    create: {
      registration: "DEMO-TRUCK-01",
      category: "Heavy truck",
      model: "Demo 20ft container",
      capacity: 10000,
    },
    update: {},
  });
  await db.driver.upsert({
    where: { licenseNumber: "DEMO-LICENCE-01" },
    create: {
      name: "Demo Driver",
      phone: "0000000000",
      licenseNumber: "DEMO-LICENCE-01",
      licenseExpiry: new Date("2030-01-01"),
      emergencyContact: "0000000000",
    },
    update: {},
  });
  if (!(await db.route.findFirst({ where: { name: "DEMO Delhi – Jaipur" } })))
    await db.route.create({
      data: {
        name: "DEMO Delhi – Jaipur",
        origin: "Delhi",
        destination: "Jaipur",
        distance: 280,
        duration: 6,
        toll: 0,
      },
    });
  const booking = await db.booking.upsert({
    where: { number: "SSW-DEMO-001" },
    create: {
      number: "SSW-DEMO-001",
      customerId: customer.id,
      branchId: branch.id,
      status: "CONFIRMED",
      pickupAddress: "Demo pickup address",
      pickupCity: "Delhi",
      pickupState: "Delhi",
      pickupPin: "110001",
      pickupContact: "Demo sender",
      pickupPhone: "0000000000",
      deliveryAddress: "Demo delivery address",
      deliveryCity: "Jaipur",
      deliveryState: "Rajasthan",
      deliveryPin: "302001",
      deliveryContact: "Demo receiver",
      deliveryPhone: "0000000000",
      pickupDate: new Date(),
      goods: "Demo packaged components",
      category: "Industrial",
      packages: 10,
      weight: 450,
      declaredValue: 50000,
      service: "PTL",
      vehicleType: "Truck",
      demo: true,
    },
    update: {},
  });
  await db.shipment.upsert({
    where: { bookingId: booking.id },
    create: {
      bookingId: booking.id,
      lrNumber: "LR-DEMO-001",
      tracking: {
        create: {
          status: "CONFIRMED",
          location: "Delhi",
          description: "Demonstration booking confirmation",
          updatedBy: "seed",
        },
      },
    },
    update: {},
  });
  await db.invoice.upsert({
    where: { number: "INV-DEMO-001" },
    create: {
      number: "INV-DEMO-001",
      customerId: customer.id,
      bookingId: booking.id,
      subtotal: 5000,
      discount: 0,
      taxRate: 18,
      tax: 900,
      total: 5900,
      interstate: true,
      dueDate: new Date(Date.now() + 14 * 86400000),
      items: { create: { description: "Demo freight charges", amount: 5000 } },
    },
    update: {},
  });
  console.log("Explicit demo records seeded. Tracking: LR-DEMO-001.");
}
main().finally(() => db.$disconnect());
