import {
  test,
  expect,
  request,
  type APIRequestContext,
} from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { randomBytes } from "node:crypto";
const db = new PrismaClient(),
  tag = Date.now().toString(),
  password = randomBytes(20).toString("hex");
let admin: APIRequestContext,
  customer: APIRequestContext,
  outsider: APIRequestContext,
  driver: APIRequestContext;
let customerId: string,
  driverId: string,
  vehicleId: string,
  bookingId: string,
  lrNumber: string,
  invoiceId: string;
const origin = { Origin: "http://localhost:3000" };
async function login(email: string, secret = password) {
  const ctx = await request.newContext({
    baseURL: "http://localhost:3000",
    extraHTTPHeaders: origin,
  });
  const csrf = await (await ctx.get("/api/auth/csrf")).json();
  await ctx.post("/api/auth/callback/credentials", {
    form: { email, password: secret, csrfToken: csrf.csrfToken, json: "true" },
  });
  return ctx;
}
test.beforeAll(async () => {
  const ph = await hash(password, 12);
  for (const [name, role] of [
    ["admin", "SUPER_ADMIN"],
    ["customer", "CUSTOMER"],
    ["outsider", "CUSTOMER"],
    ["driver", "DRIVER"],
  ] as const) {
    const u = await db.user.create({
      data: {
        name: "TEST " + name,
        email: `${name}-${tag}@example.test`,
        passwordHash: ph,
        role,
      },
    });
    if (name === "customer") customerId = u.id;
    if (name === "driver") {
      const d = await db.driver.create({
        data: {
          userId: u.id,
          name: "TEST driver " + tag,
          phone: "9999999999",
          licenseNumber: "TEST-" + tag,
          licenseExpiry: new Date("2035-01-01"),
          emergencyContact: "9999999999",
        },
      });
      driverId = d.id;
    }
  }
  const v = await db.vehicle.create({
    data: {
      registration: "TEST-" + tag,
      category: "Truck",
      model: "Test truck",
      capacity: 10000,
    },
  });
  vehicleId = v.id;
  [admin, customer, outsider, driver] = await Promise.all(
    ["admin", "customer", "outsider", "driver"].map((n) =>
      login(`${n}-${tag}@example.test`),
    ),
  );
});
test.afterAll(async () => {
  await Promise.all(
    [admin, customer, outsider, driver].filter(Boolean).map((c) => c.dispose()),
  );
  // Only remove fixtures belonging to this invocation, including on assertion failure.
  const users = (
    await db.user.findMany({
      where: { email: { endsWith: `-${tag}@example.test` } },
      select: { id: true },
    })
  ).map((u) => u.id);
  const owned = { customerId: { in: users } };
  const shipmentScope = { booking: owned };
  await db.$transaction(async (tx) => {
    await tx.paymentTransaction.deleteMany({
      where: { payment: { invoice: owned } },
    });
    await tx.refund.deleteMany({ where: { payment: { invoice: owned } } });
    await tx.payment.deleteMany({ where: { invoice: owned } });
    await tx.invoiceItem.deleteMany({ where: { invoice: owned } });
    await tx.invoice.deleteMany({ where: owned });
    await tx.proofOfDelivery.deleteMany({
      where: { delivery: { shipment: shipmentScope } },
    });
    await tx.delivery.deleteMany({ where: { shipment: shipmentScope } });
    await tx.shipmentDocument.deleteMany({
      where: { shipment: shipmentScope },
    });
    await tx.shipmentAssignment.deleteMany({
      where: { shipment: shipmentScope },
    });
    await tx.shipmentTracking.deleteMany({
      where: { shipment: shipmentScope },
    });
    await tx.shipment.deleteMany({ where: shipmentScope });
    await tx.quotation.deleteMany({ where: owned });
    await tx.booking.deleteMany({ where: owned });
    await tx.supportMessage.deleteMany({ where: { ticket: owned } });
    await tx.supportTicket.deleteMany({ where: owned });
    await tx.notification.deleteMany({ where: { userId: { in: users } } });
    await tx.auditLog.deleteMany({ where: { userId: { in: users } } });
    await tx.driverAttendance.deleteMany({
      where: { driver: { userId: { in: users } } },
    });
    await tx.driver.deleteMany({ where: { userId: { in: users } } });
    await tx.vehicle.deleteMany({ where: { registration: "TEST-" + tag } });
    await tx.user.deleteMany({ where: { id: { in: users } } });
    await tx.stockMovement.deleteMany({
      where: { warehouse: { branch: { code: "TEST-" + tag } } },
    });
    await tx.warehouse.deleteMany({
      where: { branch: { code: "TEST-" + tag } },
    });
    await tx.branch.deleteMany({ where: { code: "TEST-" + tag } });
  });
  await db.$disconnect();
});
test("full booking, assignment, delivery, invoice and payment workflow with access controls", async () => {
  const denied = await outsider.get("/api/vehicles");
  expect(denied.status()).toBe(403);
  const registration = await outsider.post("/api/register", {
    data: {
      name: "TEST registration",
      email: `registered-${tag}@example.test`,
      password,
      role: "SUPER_ADMIN",
    },
  });
  expect(registration.status()).toBe(201);
  expect(
    (
      await db.user.findUnique({
        where: { email: `registered-${tag}@example.test` },
      })
    )?.role,
  ).toBe("CUSTOMER");
  const booking = {
    pickupAddress: "TEST Pickup",
    pickupCity: "Delhi",
    pickupState: "Delhi",
    pickupPin: "110001",
    pickupContact: "Sender",
    pickupPhone: "9999999999",
    deliveryAddress: "TEST Delivery",
    deliveryCity: "Jaipur",
    deliveryState: "Rajasthan",
    deliveryPin: "302001",
    deliveryContact: "Receiver",
    deliveryPhone: "9999999999",
    pickupDate: "2027-01-01",
    goods: "TEST cartons",
    category: "General",
    packages: 5,
    weight: 100,
    declaredValue: 5000,
    service: "PTL",
    vehicleType: "Truck",
  };
  expect(
    (await customer.post("/api/bookings", { data: booking })).status(),
  ).toBe(403);
  let r = await admin.post("/api/bookings", {
    data: { ...booking, customerId },
  });
  expect(r.status(), await r.text()).toBe(201);
  bookingId = (await r.json()).id;
  expect((await outsider.get("/api/bookings")).status()).toBe(403);
  r = await outsider.patch("/api/bookings/" + bookingId, {
    data: { status: "CANCELLED", location: "Delhi" },
  });
  expect(r.status()).toBe(403);
  r = await customer.patch("/api/bookings/" + bookingId, {
    data: { status: "CONFIRMED", location: "Delhi" },
  });
  expect(r.status()).toBe(403);
  r = await admin.patch("/api/bookings/" + bookingId, {
    data: { status: "CONFIRMED", location: "Delhi" },
  });
  expect(r.status(), await r.text()).toBe(200);
  lrNumber = (await r.json()).lrNumber;
  expect((await outsider.get("/api/documents/" + bookingId)).status()).toBe(
    403,
  );
  expect((await customer.get("/api/documents/" + bookingId)).status()).toBe(
    403,
  );
  r = await admin.get("/api/documents/" + bookingId);
  expect(r.status()).toBe(200);
  expect(r.headers()["content-type"]).toBe("application/pdf");
  r = await admin.patch("/api/bookings/" + bookingId, {
    data: {
      status: "VEHICLE_ASSIGNED",
      location: "Delhi",
      vehicleId,
      driverId,
    },
  });
  expect(r.status(), await r.text()).toBe(200);
  expect((await (await driver.get("/api/bookings")).json()).total).toBe(1);
  for (const status of ["PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"]) {
    r = await driver.patch("/api/bookings/" + bookingId, {
      data: { status, location: "Jaipur" },
    });
    expect(r.status(), await r.text()).toBe(200);
  }
  r = await driver.patch("/api/bookings/" + bookingId, {
    data: { status: "DELIVERED", location: "Jaipur" },
  });
  expect(r.status()).toBe(400);
  r = await driver.patch("/api/bookings/" + bookingId, {
    data: {
      status: "DELIVERED",
      location: "Jaipur",
      receiver: "TEST receiver",
      signature: "Received all 5 cartons",
    },
  });
  expect(r.status(), await r.text()).toBe(200);
  expect(
    (await db.vehicle.findUnique({ where: { id: vehicleId } }))?.status,
  ).toBe("AVAILABLE");
  const anon = await request.newContext({ baseURL: "http://localhost:3000" });
  expect((await anon.get("/api/tracking/" + lrNumber)).status()).toBe(401);
  await anon.dispose();
  expect((await outsider.get("/api/tracking/" + lrNumber)).status()).toBe(404);
  expect((await admin.get("/api/tracking/" + lrNumber)).status()).toBe(200);
  expect((await driver.get("/api/tracking/" + lrNumber)).status()).toBe(200);
  const trackingResponse = await customer.get("/api/tracking/" + lrNumber);
  expect(trackingResponse.status()).toBe(200);
  expect(trackingResponse.headers()["cache-control"]).toContain("no-store");
  const tracking = await trackingResponse.json();
  expect(tracking.booking.status).toBe("DELIVERED");
  expect(tracking).not.toHaveProperty("customerId");
  expect(tracking.booking).not.toHaveProperty("pickupAddress");
  expect(tracking.gps.available).toBe(false);
  r = await admin.post("/api/invoices", {
    data: {
      bookingId,
      subtotal: 1000,
      discount: 100,
      taxRate: 18,
      dueDate: "2027-02-01",
    },
  });
  expect(r.status(), await r.text()).toBe(201);
  const invoice = await r.json();
  invoiceId = invoice.id;
  expect(Number(invoice.total)).toBe(1062);
  r = await customer.post("/api/payments", {
    data: { invoiceId, amount: 100, method: "CASH", reference: "TEST-" + tag },
  });
  expect(r.status()).toBe(403);
  r = await admin.post("/api/payments", {
    data: {
      invoiceId,
      amount: 500,
      method: "BANK_TRANSFER",
      reference: "TEST-P1-" + tag,
    },
  });
  expect(r.status(), await r.text()).toBe(201);
  expect(
    (await db.invoice.findUnique({ where: { id: invoiceId } }))?.status,
  ).toBe("PARTIALLY_PAID");
  r = await admin.post("/api/payments", {
    data: {
      invoiceId,
      amount: 563,
      method: "CASH",
      reference: "TEST-OVER-" + tag,
    },
  });
  expect(r.status()).toBe(400);
  r = await admin.post("/api/payments", {
    data: {
      invoiceId,
      amount: 562,
      method: "CASH",
      reference: "TEST-P2-" + tag,
    },
  });
  expect(r.status()).toBe(201);
  expect(
    (await db.invoice.findUnique({ where: { id: invoiceId } }))?.status,
  ).toBe("PAID");
  r = await admin.post("/api/quotations", {
    data: {
      customerId,
      origin: "Delhi",
      destination: "Jaipur",
      goods: "TEST boxes",
      weight: 100,
      service: "PTL",
    },
  });
  expect(r.status()).toBe(201);
  const q = await r.json();
  r = await admin.patch("/api/quotations/" + q.id, {
    data: { action: "QUOTE", amount: 2500 },
  });
  expect(r.status()).toBe(200);
  r = await admin.patch("/api/quotations/" + q.id, {
    data: { action: "ACCEPT" },
  });
  expect(r.status()).toBe(200);
  r = await admin.patch("/api/quotations/" + q.id, {
    data: { action: "CONVERT", booking },
  });
  expect(r.status()).toBe(200);
  expect(
    (await db.quotation.findUnique({ where: { id: q.id } }))?.bookingId,
  ).toBeTruthy();
  r = await admin.post("/api/support", {
    data: {
      customerId,
      subject: "TEST issue",
      category: "Billing",
      description: "Please confirm receipt",
    },
  });
  expect(r.status()).toBe(201);
  const ticket = await r.json();
  expect((await outsider.get("/api/support/" + ticket.id)).status()).toBe(403);
  r = await admin.post("/api/support/" + ticket.id, {
    data: { body: "Payment confirmed", status: "RESOLVED" },
  });
  expect(r.status()).toBe(200);
  expect(
    (await (await admin.get("/api/support/" + ticket.id)).json()).status,
  ).toBe("RESOLVED");
  expect((await customer.get("/api/reports?resource=bookings")).status()).toBe(
    403,
  );
  expect(
    (await admin.get("/api/reports?resource=bookings")).headers()[
      "content-type"
    ],
  ).toContain("text/csv");
  const hostile = await customer.post("/api/bookings", {
    headers: { Origin: "https://untrusted.example" },
    data: booking,
  });
  expect(hostile.status()).toBe(403);
  expect(customerId).toBeTruthy();
});
test("warehouse stock bounds, driver linking, attendance and password-session revocation", async () => {
  const branch = await db.branch.create({
    data: {
      name: "TEST Branch " + tag,
      code: "TEST-" + tag,
      address: "Test",
      city: "Delhi",
      state: "Delhi",
      pin: "110001",
      phone: "9999999999",
    },
  });
  const warehouse = await db.warehouse.create({
    data: { name: "TEST Warehouse " + tag, branchId: branch.id, capacity: 100 },
  });
  for (const [quantity, status] of [
    [60, 200],
    [50, 400],
    [-70, 400],
    [-20, 200],
  ]) {
    const r = await admin.post("/api/operations", {
      data: {
        action: "STOCK_MOVEMENT",
        warehouseId: warehouse.id,
        reference: "TEST-" + tag,
        quantity,
        description: "Test movement",
      },
    });
    expect(r.status(), await r.text()).toBe(status);
  }
  expect(
    (await db.warehouse.findUnique({ where: { id: warehouse.id } }))?.occupied,
  ).toBe(40);
  expect(
    (
      await customer.post("/api/operations", {
        data: {
          action: "STOCK_MOVEMENT",
          warehouseId: warehouse.id,
          reference: "TEST",
          quantity: 1,
          description: "Denied",
        },
      })
    ).status(),
  ).toBe(403);
  let r = await admin.post("/api/operations", {
    data: { action: "LINK_DRIVER", driverId, userId: customerId },
  });
  expect(r.status()).toBe(400);
  r = await admin.post("/api/operations", {
    data: { action: "ATTENDANCE", driverId, date: "2027-01-01", present: true },
  });
  expect(r.status()).toBe(200);
  r = await customer.patch("/api/profile", {
    data: { currentPassword: password, newPassword: password + "new" },
  });
  expect(r.status()).toBe(200);
  expect((await customer.get("/api/bookings")).status()).toBe(401);
  expect((await customer.get("/api/tracking/" + lrNumber)).status()).toBe(401);
  await db.stockMovement.deleteMany({ where: { warehouseId: warehouse.id } });
  await db.warehouse.delete({ where: { id: warehouse.id } });
  await db.branch.delete({ where: { id: branch.id } });
  await db.driverAttendance.deleteMany({ where: { driverId } });
});
test("separate portal entrypoints enforce the account role", async () => {
  const anon = await request.newContext({ baseURL: "http://localhost:3000" });
  expect((await anon.get("/admin")).url()).toContain("/admin/login");
  expect((await anon.get("/customer")).url()).toContain("/customer/login");
  expect((await admin.get("/admin/dashboard")).status()).toBe(200);
  expect(
    (await outsider.get("/admin/dashboard", { maxRedirects: 0 })).headers()
      .location,
  ).toBe("/#shipment-tracking");
  expect(
    (await outsider.get("/customer/dashboard", { maxRedirects: 0 })).headers()
      .location,
  ).toBe("/#shipment-tracking");
  expect(
    (
      await outsider.get("/auth/continue?next=%2Ftracking%3Fnumber%3DLR-123", {
        maxRedirects: 0,
      })
    ).headers().location,
  ).toBe("http://localhost:3000/?tracking=LR-123#shipment-tracking");
  expect(
    (await admin.get("/auth/continue", { maxRedirects: 0 })).headers().location,
  ).toBe("http://localhost:3000/admin/dashboard");
  expect((await driver.get("/customer/dashboard")).url()).toContain(
    "/employee",
  );
  const disabled = await anon.post("/api/auth/phone/send", {
    headers: origin,
    data: { phone: "+919876543210" },
  });
  expect(disabled.status()).toBe(503);
  await anon.dispose();
});

test("admin generates employee credentials, enforces roles and revokes sessions on reset", async () => {
  expect(
    (
      await outsider.post("/api/employees", {
        data: {
          name: "Denied",
          email: `denied-${tag}@example.test`,
          role: "ADMIN",
        },
      })
    ).status(),
  ).toBe(403);
  const create = await admin.post("/api/employees", {
    data: {
      name: "TEST Employee",
      email: `employee-${tag}@example.test`,
      role: "BOOKING_EXECUTIVE",
    },
  });
  expect(create.status(), await create.text()).toBe(201);
  const employee = await create.json();
  expect(employee.password.length).toBeGreaterThanOrEqual(24);
  expect(employee.loginPath).toBe("/employee/login");
  expect(create.headers()["cache-control"]).toContain("no-store");
  const staff = await login(employee.email, employee.password);
  try {
    expect(
      (await staff.get("/auth/continue", { maxRedirects: 0 })).headers()
        .location,
    ).toBe("http://localhost:3000/employee/dashboard");
    expect((await staff.get("/api/bookings")).status()).toBe(200);
    expect((await staff.get("/api/invoices")).status()).toBe(403);
    expect(
      (
        await staff.post("/api/employees", {
          data: {
            name: "Denied",
            email: `nope-${tag}@example.test`,
            role: "ADMIN",
          },
        })
      ).status(),
    ).toBe(403);
    const reset = await admin.post("/api/users/reset-password", {
      data: { id: employee.id },
    });
    expect(reset.status()).toBe(200);
    const replacement = await reset.json();
    expect(replacement.password).not.toBe(employee.password);
    expect((await staff.get("/api/bookings")).status()).toBe(401);
    const refreshed = await login(employee.email, replacement.password);
    expect((await refreshed.get("/api/bookings")).status()).toBe(200);
    expect(
      (
        await admin.patch("/api/users", {
          data: { id: employee.id, active: false },
        })
      ).status(),
    ).toBe(200);
    expect((await refreshed.get("/api/bookings")).status()).toBe(401);
    await refreshed.dispose();
    const duplicate = await admin.post("/api/employees", {
      data: {
        name: "Duplicate",
        email: employee.email,
        role: "BOOKING_EXECUTIVE",
      },
    });
    expect(duplicate.status()).toBe(409);
    expect(
      (
        await admin.post("/api/employees", {
          data: {
            name: "No branch",
            email: `no-branch-${tag}@example.test`,
            role: "BRANCH_MANAGER",
          },
        })
      ).status(),
    ).toBe(400);
    expect(
      (
        await admin.post("/api/employees", {
          data: {
            name: "Bad branch",
            email: `bad-branch-${tag}@example.test`,
            role: "DRIVER",
            branchId: "invalid",
          },
        })
      ).status(),
    ).toBe(400);
    const customerAccount = await admin.post("/api/customers", {
      data: {
        name: "TEST tracking",
        email: `tracking-${tag}@example.test`,
        role: "SUPER_ADMIN",
      },
    });
    expect(customerAccount.status()).toBe(201);
    expect((await customerAccount.json()).role).toBe("CUSTOMER");
  } finally {
    await staff.dispose();
  }
});
