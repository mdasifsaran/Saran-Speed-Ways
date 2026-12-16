import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { bookingScope, delegate, type Actor } from "@/lib/data";
import type { ResourceName } from "@/lib/resources";
import { AdminDashboard } from "./admin-dashboard";
import { EmployeeModuleDashboard } from "./employee-module-dashboard";

export async function Dashboard({ user }: { user: Actor }) {
  if (
    !["CUSTOMER", "DRIVER"].includes(user.role) &&
    !can(user.role, "bookings")
  ) {
    const modules = (
      user.role === "ACCOUNTANT"
        ? ["invoices", "payments", "expenses"]
        : user.role === "FLEET_MANAGER"
          ? ["vehicles", "drivers", "maintenance", "routes"]
          : ["support", "contact"]
    ).filter((module) => can(user.role, module));
    const counts = await Promise.all(
      modules.map(async (module) => ({
        module,
        total: await (module === "invoices"
          ? db.invoice.count()
          : module === "payments"
            ? db.payment.count()
            : delegate(module as ResourceName).count({ where: {} })),
      })),
    );
    return <EmployeeModuleDashboard name={user.name} counts={counts} />;
  }
  const where = bookingScope(user),
    finance = ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT", "CUSTOMER"].includes(
      user.role,
    );
  const [recent, statuses, financial, expenses] = await Promise.all([
    db.booking.findMany({
      where,
      take: 6,
      orderBy: { createdAt: "desc" },
      include: {
        shipment: true,
        customer: { select: { name: true, company: true } },
      },
    }),
    db.booking.groupBy({ by: ["status"], where, _count: true }),
    finance
      ? db.invoice.aggregate({
          where: user.role === "CUSTOMER" ? { customerId: user.id } : {},
          _sum: { total: true, paid: true },
        })
      : null,
    finance && user.role !== "CUSTOMER"
      ? db.expense.aggregate({ _sum: { amount: true } })
      : null,
  ]);
  // The status distribution already contains all three headline totals.
  const total = statuses.reduce((sum, row) => sum + row._count, 0);
  const active = statuses.reduce(
    (sum, row) =>
      sum +
      (["DELIVERED", "CANCELLED", "PENDING"].includes(row.status)
        ? 0
        : row._count),
    0,
  );
  const delivered =
    statuses.find((row) => row.status === "DELIVERED")?._count ?? 0;
  const outstanding =
    Number(financial?._sum.total ?? 0) - Number(financial?._sum.paid ?? 0);
  return (
    <AdminDashboard
      name={user.name}
      role={user.role}
      total={total}
      active={active}
      delivered={delivered}
      outstanding={outstanding}
      recent={recent}
      statuses={statuses}
      invoiced={Number(financial?._sum.total ?? 0)}
      collected={Number(financial?._sum.paid ?? 0)}
      expenses={Number(expenses?._sum.amount ?? 0)}
    />
  );
}
