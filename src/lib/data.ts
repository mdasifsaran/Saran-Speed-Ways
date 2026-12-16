import { Prisma } from "@prisma/client";
import { db } from "./db";
import { currentUser } from "./auth";
import { can } from "./permissions";
import { HttpError } from "./security";
import { resources, type ResourceName } from "./resources";
export type Actor = NonNullable<Awaited<ReturnType<typeof currentUser>>>;
export async function authorize(resource: string) {
  const u = await currentUser();
  if (!u) throw new HttpError(401, "Please sign in");
  if (u.role === "CUSTOMER") {
    if (resource !== "tracking")
      throw new HttpError(
        403,
        "Customer accounts can only track their shipments.",
      );
  } else if (resource === "tracking") {
    if (u.role !== "DRIVER" && !can(u.role, "shipments"))
      throw new HttpError(403, "Access denied");
  } else if (u.role === "DRIVER") {
    if (
      !["bookings", "shipments", "notifications", "profile"].includes(resource)
    )
      throw new HttpError(403, "Access denied");
  } else if (
    !can(u.role, resource) &&
    !["notifications", "profile"].includes(resource)
  )
    throw new HttpError(403, "Access denied");
  return u;
}
export function bookingScope(u: Actor): Prisma.BookingWhereInput {
  if (u.role === "CUSTOMER") return { customerId: u.id };
  if (u.role === "DRIVER")
    return {
      shipment: { assignments: { some: { driver: { userId: u.id } } } },
    };
  if (u.role === "BRANCH_MANAGER")
    return { branchId: u.branchId ?? "__none__" };
  return {};
}
// Delegates share this deliberately narrow interface; callers cannot supply a model name.
type Delegate = {
  findMany(args: unknown): Promise<Record<string, unknown>[]>;
  count(args: unknown): Promise<number>;
  create(args: unknown): Promise<Record<string, unknown>>;
  update(args: unknown): Promise<Record<string, unknown>>;
};
export function delegate(resource: ResourceName) {
  return (db as unknown as Record<string, Delegate>)[resources[resource].model];
}
export async function records(
  resource: string,
  u: Actor,
  page = 1,
  query = "",
) {
  const take = 20,
    skip = (page - 1) * take;
  if (["bookings", "shipments"].includes(resource)) {
    const where: Prisma.BookingWhereInput = {
      ...bookingScope(u),
      ...(resource === "shipments" ? { shipment: { isNot: null } } : {}),
      ...(query
        ? {
            OR: [
              { number: { contains: query, mode: "insensitive" } },
              { pickupCity: { contains: query, mode: "insensitive" } },
              { deliveryCity: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    if (u.role === "DRIVER") Object.assign(where, bookingScope(u));
    const [items, total] = await Promise.all([
      db.booking.findMany({
        where,
        include: {
          shipment: {
            include: {
              assignments: {
                where: { active: true },
                include: {
                  vehicle: true,
                  driver: { select: { name: true, phone: true } },
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take,
        skip,
      }),
      db.booking.count({ where }),
    ]);
    return { items, total };
  }
  if (resource === "invoices") {
    const where = u.role === "CUSTOMER" ? { customerId: u.id } : {};
    const [items, total] = await Promise.all([
      db.invoice.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take,
        skip,
      }),
      db.invoice.count({ where }),
    ]);
    return { items, total };
  }
  if (resource === "payments") {
    const where =
      u.role === "CUSTOMER" ? { invoice: { customerId: u.id } } : {};
    const [items, total] = await Promise.all([
      db.payment.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: "desc" },
      }),
      db.payment.count({ where }),
    ]);
    return { items, total };
  }
  if (resource === "notifications") {
    const [items, total] = await Promise.all([
      db.notification.findMany({
        where: { userId: u.id },
        take,
        skip,
        orderBy: { createdAt: "desc" },
      }),
      db.notification.count({ where: { userId: u.id } }),
    ]);
    return { items, total };
  }
  if (resource === "customers" || resource === "employees") {
    const where = {
      role:
        resource === "customers"
          ? ("CUSTOMER" as const)
          : { not: "CUSTOMER" as const },
      ...(u.role === "BRANCH_MANAGER"
        ? { bookings: { some: { branchId: u.branchId ?? "__none__" } } }
        : {}),
    };
    const [items, total] = await Promise.all([
      db.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          active: true,
          createdAt: true,
        },
        take,
        skip,
      }),
      db.user.count({ where }),
    ]);
    return { items, total };
  }
  if (resource === "audit-logs") {
    const [items, total] = await Promise.all([
      db.auditLog.findMany({
        take,
        skip,
        orderBy: { createdAt: "desc" },
      }),
      db.auditLog.count(),
    ]);
    return { items, total };
  }
  if (!(resource in resources)) throw new HttpError(404, "Module not found");
  const where: Record<string, unknown> = {};
  if (resource === "addresses") where.userId = u.id;
  if (["support", "quotations"].includes(resource) && u.role === "CUSTOMER")
    where.customerId = u.id;
  const d = delegate(resource as ResourceName);
  const [items, total] = await Promise.all([
    d.findMany({
      where,
      take,
      skip,
      orderBy: { createdAt: "desc" },
    }),
    d.count({ where }),
  ]);
  return { items, total };
}
