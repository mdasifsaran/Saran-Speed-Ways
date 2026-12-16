import { PortalLink as Link } from "@/components/portal-link";
import {
  Users,
  UserPlus,
  FileText,
  Package,
  Truck,
  ArrowUpRight,
  Receipt,
  CheckCircle2,
} from "lucide-react";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { bookingScope, records, type Actor } from "@/lib/data";
import { AdminDashboard } from "./admin-dashboard";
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
    ).filter((m) => can(user.role, m));
    const counts = await Promise.all(
      modules.map(async (module) => ({
        module,
        total: (await records(module, user)).total,
      })),
    );
    return (
      <>
        <div className="page-intro">
          <span className="section-label">Your workspace</span>
          <h1>Welcome back, {user.name.split(" ")[0]}.</h1>
          <p className="muted">Manage the operations assigned to your role.</p>
        </div>
        <div className="grid four">
          {counts.map((x) => (
            <Link className="card" href={"/portal/" + x.module} key={x.module}>
              <span
                className="kpi-label"
                style={{ textTransform: "capitalize" }}
              >
                {x.module}
              </span>
              <div className="kpi-value">{x.total}</div>
              <span className="service-link">Manage records →</span>
            </Link>
          ))}
        </div>
      </>
    );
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
  if (["SUPER_ADMIN", "ADMIN"].includes(user.role)) {
    return (
      <AdminDashboard
        name={user.name}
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
  return (
    <>
      <div className="page-intro flex">
        <div>
          <span className="section-label">Your logistics at a glance</span>
          <h1>Welcome back, {user.name.split(" ")[0]}.</h1>
          <p className="muted">Here’s what’s moving across your operations.</p>
        </div>
        {user.role !== "DRIVER" && user.role !== "ACCOUNTANT" && (
          <Link href="/portal/bookings/new" className="btn">
            + New booking
          </Link>
        )}
      </div>
      {["SUPER_ADMIN", "ADMIN"].includes(user.role) && (
        <div className="grid three admin-actions">
          <Link className="card" href="/portal/employees">
            <UserPlus size={25} />
            <div>
              <h2>People and Sharing</h2>
              <p className="muted">
                Create employee accounts, manage access and share login details.
              </p>
            </div>
          </Link>
          <Link className="card" href="/portal/customers/new">
            <Users size={25} />
            <div>
              <h2>Customer tracking accounts</h2>
              <p className="muted">
                Create a customer login, then link their shipments through
                bookings.
              </p>
            </div>
          </Link>
          <Link className="card" href="/portal/reports">
            <FileText size={25} />
            <div>
              <h2>Operations & accounts</h2>
              <p className="muted">
                Review bookings, invoices, collections and operational reports.
              </p>
            </div>
          </Link>
        </div>
      )}
      <div className="grid four">
        {[
          ["Total bookings", total, Package],
          ["Active shipments", active, Truck],
          ["Delivered shipments", delivered, CheckCircle2],
          [
            finance ? "Outstanding invoices" : "Pending bookings",
            finance
              ? "₹" + outstanding.toLocaleString("en-IN")
              : (statuses.find((s) => s.status === "PENDING")?._count ?? 0),
            Receipt,
          ],
        ].map(([title, value, Icon]) => {
          const I = Icon as typeof Package;
          return (
            <div className="card" key={String(title)}>
              <div className="flex">
                <span className="kpi-label">{String(title)}</span>
                <I size={18} color="#8495aa" />
              </div>
              <div className="kpi-value">{String(value)}</div>
              <span className="muted">Calculated from your records</span>
            </div>
          );
        })}
      </div>
      <div className="grid two spacer dashboard-grid">
        <section className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div className="flex" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>Recent bookings</h2>
            <Link
              className="service-link"
              style={{ margin: 0 }}
              href="/portal/bookings"
            >
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="table-wrap" style={{ border: 0, borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Booking reference</th>
                  <th>Journey</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <Link href={"/portal/bookings/" + b.id}>{b.number}</Link>
                      {b.demo && (
                        <small style={{ display: "block" }}>DEMO</small>
                      )}
                    </td>
                    <td>
                      {b.pickupCity} → {b.deliveryCity}
                    </td>
                    <td>
                      <span className={"badge " + b.status}>
                        {b.status.replaceAll("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!recent.length && (
              <div className="empty">
                <Package size={36} />
                <p>No bookings yet.</p>
                <p className="muted">
                  Create your first booking to get started.
                </p>
              </div>
            )}
          </div>
        </section>
        <section className="card">
          <h2 style={{ fontSize: 17, fontWeight: 700 }}>Shipment overview</h2>
          <p className="muted">Distribution across recorded statuses</p>
          {statuses.length ? (
            statuses.map((s) => (
              <div key={s.status} className="spacer">
                <div className="flex">
                  <span className="muted">{s.status.replaceAll("_", " ")}</span>
                  <strong>{s._count}</strong>
                </div>
                <div className="progress-bar">
                  <span style={{ width: `${(s._count / total) * 100}%` }} />
                </div>
              </div>
            ))
          ) : (
            <div className="empty">
              Status distribution appears after your first booking.
            </div>
          )}
        </section>
      </div>
      {financial && (
        <div className="card spacer">
          <h2 style={{ fontSize: 17, fontWeight: 700 }}>Financial snapshot</h2>
          <div className="grid three spacer">
            <div>
              <p className="muted">Invoiced</p>
              <strong>
                ₹{Number(financial._sum.total ?? 0).toLocaleString("en-IN")}
              </strong>
            </div>
            <div>
              <p className="muted">Collected</p>
              <strong>
                ₹{Number(financial._sum.paid ?? 0).toLocaleString("en-IN")}
              </strong>
            </div>
            {expenses && (
              <div>
                <p className="muted">Recorded expenses</p>
                <strong>
                  ₹{Number(expenses._sum.amount ?? 0).toLocaleString("en-IN")}
                </strong>
              </div>
            )}
          </div>
          <p className="muted spacer">
            Operational summary. This is not a full accounting ledger.
          </p>
        </div>
      )}
      <div className="notice spacer">
        Live GPS and external notification channels require provider
        configuration. Shipment updates shown here come from saved operational
        records.
      </div>
    </>
  );
}
