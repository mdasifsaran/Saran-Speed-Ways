import { db } from "./db";
import type { Actor } from "./data";
export type Options = Record<string, { value: string; label: string }[]>;
export async function formOptions(fields: string[], u: Actor) {
  const result: Options = {};
  if (fields.includes("userId"))
    result.userId = (
      await db.user.findMany({
        where: { role: "DRIVER", active: true },
        select: { id: true, name: true },
        take: 500,
      })
    ).map((x) => ({ value: x.id, label: x.name }));
  if (fields.includes("customerId") && u.role !== "CUSTOMER")
    result.customerId = (
      await db.user.findMany({
        where: {
          role: "CUSTOMER",
          active: true,
          ...(u.role === "BRANCH_MANAGER"
            ? { bookings: { some: { branchId: u.branchId ?? "__none__" } } }
            : {}),
        },
        select: { id: true, name: true, email: true },
        take: 500,
      })
    ).map((x) => ({ value: x.id, label: x.name + " · " + x.email }));
  if (fields.includes("branchId"))
    result.branchId = (
      await db.branch.findMany({ where: { status: "ACTIVE" }, take: 500 })
    ).map((x) => ({ value: x.id, label: x.name }));
  if (fields.includes("vehicleId"))
    result.vehicleId = (
      await db.vehicle.findMany({ where: { archived: false }, take: 500 })
    ).map((x) => ({ value: x.id, label: x.registration }));
  if (fields.includes("driverId"))
    result.driverId = (
      await db.driver.findMany({ where: { archived: false }, take: 500 })
    ).map((x) => ({ value: x.id, label: x.name }));
  if (fields.includes("warehouseId"))
    result.warehouseId = (await db.warehouse.findMany({ take: 500 })).map(
      (x) => ({ value: x.id, label: x.name }),
    );
  if (fields.includes("bookingId"))
    result.bookingId = (
      await db.booking.findMany({
        where: { shipment: { isNot: null } },
        take: 500,
        orderBy: { createdAt: "desc" },
      })
    ).map((x) => ({
      value: x.id,
      label: x.number + " · " + x.pickupCity + " → " + x.deliveryCity,
    }));
  if (fields.includes("invoiceId"))
    result.invoiceId = (
      await db.invoice.findMany({
        where: { status: { in: ["UNPAID", "PARTIALLY_PAID"] } },
        take: 500,
      })
    ).map((x) => ({
      value: x.id,
      label: x.number + " · INR " + x.total.sub(x.paid),
    }));
  if (fields.includes("method"))
    result.method = ["BANK_TRANSFER", "CASH", "CREDIT"].map((x) => ({
      value: x,
      label: x.replaceAll("_", " "),
    }));
  if (fields.includes("role"))
    result.role = [
      "ADMIN",
      "BRANCH_MANAGER",
      "OPERATIONS_MANAGER",
      "BOOKING_EXECUTIVE",
      "ACCOUNTANT",
      "FLEET_MANAGER",
      "DRIVER",
      "SUPPORT_AGENT",
    ]
      .filter((x) => x !== "ADMIN" || u.role === "SUPER_ADMIN")
      .map((x) => ({ value: x, label: x.replaceAll("_", " ") }));
  return result;
}
