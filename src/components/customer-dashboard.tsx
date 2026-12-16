import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  History,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { ShipmentOverview } from "./shipment-overview";
import { CustomerShipments, type CustomerShipment } from "./customer-sections";
import styles from "./admin-dashboard.module.css";

export function CustomerDashboard({
  user,
  shipments,
  statuses,
  unread,
}: {
  user: { name: string };
  shipments: CustomerShipment[];
  statuses: { status: string; _count: number }[];
  unread: number;
}) {
  const total = statuses.reduce((sum, item) => sum + item._count, 0);
  const delivered =
    statuses.find((item) => item.status === "DELIVERED")?._count ?? 0;
  const active = statuses
    .filter(
      (item) => !["DELIVERED", "CANCELLED", "PENDING"].includes(item.status),
    )
    .reduce((sum, item) => sum + item._count, 0);
  const metrics = [
    {
      label: "Your Bookings",
      value: total,
      note: "View your booking history",
      icon: Package,
      tone: "orange",
      href: "/app/booking-history",
    },
    {
      label: "On the Move",
      value: active,
      note: "Bookings in progress",
      icon: Truck,
      tone: "blue",
      href: "/app/shipments",
    },
    {
      label: "Delivered",
      value: delivered,
      note: "Completed deliveries",
      icon: CheckCircle2,
      tone: "green",
      href: "/app/shipments",
    },
    {
      label: "Unread Updates",
      value: unread,
      note: "Notifications for you",
      icon: Bell,
      tone: "red",
      href: "/app/updates",
    },
  ];
  return (
    <div className={styles.dashboard}>
      <section className={styles.hero}>
        <div className={styles.heroImage} aria-hidden="true" />
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>YOUR SHIPMENTS, CONNECTED</span>
          <h1>
            Welcome back, <span>{user.name.split(" ")[0]}.</span>
          </h1>
          <p>Every journey, every update. All in your space.</p>
        </div>
        <Link href="/app/tracking" className={styles.newBooking}>
          <MapPin size={19} />
          Track Shipment
        </Link>
      </section>
      <div className={styles.dashboardBody}>
        <div className={styles.actions}>
          {[
            {
              title: "Track Your Shipment",
              text: "Find the latest recorded update using your LR number.",
              icon: MapPin,
              href: "/app/tracking",
            },
            {
              title: "Your Shipments",
              text: "See your shipments and delivery statuses in one place.",
              icon: Package,
              href: "/app/shipments",
            },
            {
              title: "Your Booking History",
              text: "Review your bookings, dates and past journeys.",
              icon: History,
              href: "/app/booking-history",
            },
          ].map(({ title, text, icon: Icon, href }) => (
            <Link key={title} href={href} className={styles.actionCard}>
              <span className={styles.actionIcon}>
                <Icon size={28} />
              </span>
              <div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>
              <ChevronRight className={styles.actionArrow} size={19} />
            </Link>
          ))}
        </div>
        <div className={styles.metrics}>
          {metrics.map(({ label, value, note, icon: Icon, tone, href }) => (
            <Link
              key={label}
              href={href}
              className={styles.metric}
              data-tone={tone}
            >
              <div className={styles.metricHeading}>
                <span className={styles.metricIcon}>
                  <Icon size={24} />
                </span>
                <h2>{label}</h2>
              </div>
              <strong className={styles.metricValue}>
                {value.toLocaleString("en-IN")}
              </strong>
              <p>{note}</p>
            </Link>
          ))}
        </div>
        <div className={styles.overviewGrid}>
          <CustomerShipments shipments={shipments} preview />
          <ShipmentOverview total={total} statuses={statuses} />
        </div>
        <p className={styles.recordNote}>
          <ShieldCheck size={14} />
          Only records linked to your account are shown.
        </p>
      </div>
    </div>
  );
}
