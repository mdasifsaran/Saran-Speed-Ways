import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { bookingScope, records, type Actor } from "@/lib/data";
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
        total: (await records(module, user)).total,
      })),
    );
    return <EmployeeModuleDashboard name={user.name} counts={counts} />;
  }
  const where = bookingScope(user),
    finance = ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT", "CUSTOMER"].includes(
      user.role,
    );
  const [total, active, delivered, recent, statuses, financial, expenses] =
    await Promise.all([
      db.booking.count({ where }),
      db.booking.count({
        where: {
          ...where,
          status: { notIn: ["DELIVERED", "CANCELLED", "PENDING"] },
        },
      }),
      db.booking.count({ where: { ...where, status: "DELIVERED" } }),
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
