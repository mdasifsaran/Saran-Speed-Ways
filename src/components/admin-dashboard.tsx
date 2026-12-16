import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  IndianRupee,
  Layers3,
  Package,
  Plus,
  ShieldCheck,
  Truck,
  UserRound,
  UsersRound,
} from "lucide-react";
import { PortalLink as Link } from "./portal-link";
import styles from "./admin-dashboard.module.css";

type RecentBooking = {
  id: string;
  number: string;
  pickupCity: string;
  deliveryCity: string;
  status: string;
  createdAt: Date;
  demo: boolean;
  customer: { name: string; company: string | null };
};
const statusColors: Record<string, string> = {
  DELIVERED: "#36ad5c",
  IN_TRANSIT: "#2f8dff",
  PICKED_UP: "#ff9400",
  OUT_FOR_DELIVERY: "#9a5af5",
  PENDING: "#8295ad",
  CONFIRMED: "#1aa7a1",
  VEHICLE_ASSIGNED: "#5775d9",
  PICKUP_SCHEDULED: "#d79b32",
  AT_ORIGIN_HUB: "#7280bd",
  AT_DESTINATION_HUB: "#30a5c6",
  CANCELLED: "#e46976",
  ON_HOLD: "#bd7c3e",
  FAILED_DELIVERY: "#cc4854",
};
const statusLabel = (status: string) =>
  status
    .toLowerCase()
    .split("_")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
const money = (amount: number) =>
  "₹" + amount.toLocaleString("en-IN", { maximumFractionDigits: 2 });

export function AdminDashboard({
  name,
  total,
  active,
  delivered,
  outstanding,
  recent,
  statuses,
  invoiced,
  collected,
  expenses,
}: {
  name: string;
  total: number;
  active: number;
  delivered: number;
  outstanding: number;
  recent: RecentBooking[];
  statuses: { status: string; _count: number }[];
  invoiced: number;
  collected: number;
  expenses: number;
}) {
  const distribution = [...statuses].sort((a, b) => b._count - a._count);
  const segments = distribution.reduce<{ offset: number; stops: string[] }>(
    (acc, item) => {
      const end = acc.offset + (total ? (item._count / total) * 100 : 0);
      return {
        offset: end,
        stops: [
          ...acc.stops,
          `${statusColors[item.status] ?? "#8295ad"} ${acc.offset}% ${end}%`,
        ],
      };
    },
    { offset: 0, stops: [] },
  );
  const actions = [
    {
      title: "People and Sharing",
      text: "Create employee accounts, manage access and share login details.",
      href: "/portal/employees",
      icon: UsersRound,
    },
    {
      title: "Customer Tracking Accounts",
      text: "Create customer logins and link their shipments through bookings.",
      href: "/portal/customers/new",
      icon: UserRound,
    },
    {
      title: "Operations & Accounts",
      text: "Review bookings, invoices, collections and operational reports.",
      href: "/portal/reports",
      icon: Layers3,
    },
  ];
  const metrics = [
    {
      title: "Total Bookings",
      value: total.toLocaleString("en-IN"),
      note: "Across all recorded bookings",
      icon: CalendarDays,
      tone: "orange",
      href: "/portal/bookings",
    },
    {
      title: "Active Shipments",
      value: active.toLocaleString("en-IN"),
      note: "Bookings currently in progress",
      icon: Truck,
      tone: "blue",
      href: "/portal/shipments",
    },
    {
      title: "Delivered Shipments",
      value: delivered.toLocaleString("en-IN"),
      note: total
        ? `${((delivered / total) * 100).toFixed(1)}% of all bookings`
        : "Completed deliveries",
      icon: CheckCircle2,
      tone: "green",
      href: "/portal/shipments",
    },
    {
      title: "Outstanding Invoices",
      value: money(outstanding),
      note: "Total invoiced less payments",
      icon: IndianRupee,
      tone: "red",
      href: "/portal/invoices",
    },
  ];
  return (
    <div className={styles.dashboard}>
      <section className={styles.hero}>
        <div className={styles.heroImage} aria-hidden="true" />
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>YOUR LOGISTICS AT A GLANCE</span>
          <h1>
            Welcome back, <span>{name.split(" ")[0]}.</span>
          </h1>
          <p>Here’s what’s moving across your operations today.</p>
        </div>
        <Link href="/portal/bookings/new" className={styles.newBooking}>
          <Plus size={20} />
          New Booking
        </Link>
      </section>
      <div className={styles.dashboardBody}>
        <div className={styles.actions}>
          {actions.map(({ title, text, href, icon: Icon }) => (
            <Link className={styles.actionCard} href={href} key={title}>
              <span className={styles.actionIcon}>
                <Icon size={29} />
              </span>
              <div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>
              <ChevronRight size={19} className={styles.actionArrow} />
            </Link>
          ))}
        </div>
        <div className={styles.metrics}>
          {metrics.map(({ title, value, note, icon: Icon, tone, href }) => (
            <Link
              className={styles.metric}
              data-tone={tone}
              href={href}
              key={title}
            >
              <div className={styles.metricHeading}>
                <span className={styles.metricIcon}>
                  <Icon size={24} />
                </span>
                <h2>{title}</h2>
              </div>
              <strong className={styles.metricValue}>{value}</strong>
              <p>{note}</p>
            </Link>
          ))}
        </div>
        <div className={styles.overviewGrid}>
          <section className={styles.bookingsCard}>
            <div className={styles.cardHeading}>
              <h2>Recent Bookings</h2>
              <Link href="/portal/bookings">
                View all <ArrowRight size={17} />
              </Link>
            </div>
            <div className={styles.tableScroll}>
              <table className={styles.bookingsTable}>
                <thead>
                  <tr>
                    <th>Booking reference</th>
                    <th>Customer</th>
                    <th>Journey</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.slice(0, 5).map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <Link href={`/portal/bookings/${booking.id}`}>
                          <Package size={17} />
                          {booking.number}
                        </Link>
                        {booking.demo && (
                          <small className={styles.demo}>DEMO</small>
                        )}
                      </td>
                      <td>
                        {booking.customer.company || booking.customer.name}
                      </td>
                      <td>
                        {booking.pickupCity}
                        <span className={styles.journeyArrow}> → </span>
                        {booking.deliveryCity}
                      </td>
                      <td>
                        <span
                          className={styles.status}
                          style={{
                            color: statusColors[booking.status] ?? "#526780",
                            background: `${statusColors[booking.status] ?? "#8295ad"}18`,
                          }}
                        >
                          {statusLabel(booking.status)}
                        </span>
                      </td>
                      <td>
                        {booking.createdAt.toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          timeZone: "Asia/Kolkata",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!recent.length && (
              <div className={styles.empty}>
                <Package size={34} />
                <h3>Your next journey starts here.</h3>
                <p>Create a booking to see your recent activity.</p>
                <Link href="/portal/bookings/new">
                  Create your first booking <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </section>
          <section className={styles.shipmentsCard}>
            <h2>Shipment Overview</h2>
            <p className={styles.cardDescription}>
              Distribution across recorded booking statuses
            </p>
            <div className={styles.chartLayout}>
              <div
                className={styles.donut}
                style={{
                  background: total
                    ? `conic-gradient(${segments.stops.join(", ")})`
                    : "#e8eff7",
                }}
                role="img"
                aria-label={`${total.toLocaleString("en-IN")} total bookings. Status breakdown follows.`}
              >
                <div>
                  <strong>{total.toLocaleString("en-IN")}</strong>
                  <span>Total bookings</span>
                </div>
              </div>
              {distribution.length ? (
                <ul className={styles.legend}>
                  {distribution.map((item) => (
                    <li key={item.status}>
                      <span
                        className={styles.legendDot}
                        style={{
                          background: statusColors[item.status] ?? "#8295ad",
                        }}
                      />
                      <span>{statusLabel(item.status)}</span>
                      <strong>
                        {((item._count / total) * 100).toFixed(1)}%
                      </strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.noStatuses}>
                  Your shipment breakdown will appear after the first booking.
                </p>
              )}
            </div>
          </section>
        </div>
        <section className={styles.financial} aria-label="Financial snapshot">
          <div>
            <span className={styles.financialLabel}>Financial snapshot</span>
            <p>A clear view of your recorded accounts.</p>
          </div>
          <div>
            <span>Invoiced</span>
            <strong>{money(invoiced)}</strong>
          </div>
          <div>
            <span>Collected</span>
            <strong>{money(collected)}</strong>
          </div>
          <div>
            <span>Recorded expenses</span>
            <strong>{money(expenses)}</strong>
          </div>
          <Link href="/portal/reports" aria-label="View financial reports">
            <ArrowRight size={20} />
          </Link>
        </section>
        <p className={styles.recordNote}>
          <ShieldCheck size={14} />
          Summary based on saved operational records.
        </p>
      </div>
    </div>
  );
}
