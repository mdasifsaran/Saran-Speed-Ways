import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
  UserRound,
} from "lucide-react";
import { Tracking } from "./tracking";
import {
  ShipmentOverview,
  statusColors,
  statusLabel,
} from "./shipment-overview";
import styles from "./admin-dashboard.module.css";

type CustomerShipment = {
  id: string;
  lrNumber: string;
  createdAt: Date;
  booking: {
    pickupCity: string;
    deliveryCity: string;
    status: string;
    demo: boolean;
  };
};
type CustomerUpdate = {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
};

export function CustomerDashboard({
  user,
  tracking,
  shipments,
  notifications,
  statuses,
  unread,
}: {
  user: { name: string; email: string; company: string | null };
  tracking?: string;
  shipments: CustomerShipment[];
  notifications: CustomerUpdate[];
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
      note: "Linked to your account",
      icon: Package,
      tone: "orange",
      href: "#shipments",
    },
    {
      label: "On the Move",
      value: active,
      note: "Bookings in progress",
      icon: Truck,
      tone: "blue",
      href: "#shipments",
    },
    {
      label: "Delivered",
      value: delivered,
      note: "Completed deliveries",
      icon: CheckCircle2,
      tone: "green",
      href: "#shipments",
    },
    {
      label: "Unread Updates",
      value: unread,
      note: "Notifications for you",
      icon: Bell,
      tone: "red",
      href: "#updates",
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
        <a href="#track" className={styles.newBooking}>
          <MapPin size={19} />
          Track Shipment
        </a>
      </section>
      <div className={styles.dashboardBody}>
        <div className={styles.actions}>
          {[
            {
              title: "Track Your Shipment",
              text: "Find the latest recorded update using your LR number.",
              icon: MapPin,
              href: "#track",
            },
            {
              title: "Your Shipments",
              text: "See recent shipments and their delivery status in one place.",
              icon: Package,
              href: "#shipments",
            },
            {
              title: "Your Account",
              text: "View your account details and contact our team for help.",
              icon: UserRound,
              href: "#account",
            },
          ].map(({ title, text, icon: Icon, href }) => (
            <a key={title} href={href} className={styles.actionCard}>
              <span className={styles.actionIcon}>
                <Icon size={28} />
              </span>
              <div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>
              <ChevronRight className={styles.actionArrow} size={19} />
            </a>
          ))}
        </div>
        <div className={styles.metrics}>
          {metrics.map(({ label, value, note, icon: Icon, tone, href }) => (
            <a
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
            </a>
          ))}
        </div>
        <section className={styles.trackingCard} id="track">
          <div className={styles.cardHeading}>
            <div>
              <h2>Where’s my shipment?</h2>
              <p className={styles.cardDescription}>
                Your latest delivery update is a search away.
              </p>
            </div>
            <MapPin size={26} />
          </div>
          <div className={styles.trackingForm}>
            <Tracking key={tracking ?? ""} initial={tracking?.slice(0, 60)} />
          </div>
        </section>
        <div className={styles.overviewGrid}>
          <section className={styles.bookingsCard} id="shipments">
            <div className={styles.cardHeading}>
              <h2>Your shipments</h2>
              <span className={styles.cardDescription}>
                Latest {shipments.length}
              </span>
            </div>
            <div className={styles.tableScroll}>
              <table className={styles.bookingsTable}>
                <thead>
                  <tr>
                    <th>LR number</th>
                    <th>Journey</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>
                      <span className={styles.srOnly}>Track</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shipments.map((shipment) => (
                    <tr key={shipment.id}>
                      <td>
                        <Link
                          href={`/app/tracking?${new URLSearchParams({ tracking: shipment.lrNumber })}#track`}
                        >
                          <Package size={17} />
                          {shipment.lrNumber}
                        </Link>
                        {shipment.booking.demo && (
                          <small className={styles.demo}>DEMO</small>
                        )}
                      </td>
                      <td>
                        {shipment.booking.pickupCity} →{" "}
                        {shipment.booking.deliveryCity}
                      </td>
                      <td>
                        <span
                          className={styles.status}
                          style={{
                            color:
                              statusColors[shipment.booking.status] ??
                              "#526780",
                            background: `${statusColors[shipment.booking.status] ?? "#8295ad"}18`,
                          }}
                        >
                          {statusLabel(shipment.booking.status)}
                        </span>
                      </td>
                      <td>
                        {shipment.createdAt.toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          timeZone: "Asia/Kolkata",
                        })}
                      </td>
                      <td>
                        <Link
                          aria-label={`Track ${shipment.lrNumber}`}
                          href={`/app/tracking?${new URLSearchParams({ tracking: shipment.lrNumber })}#track`}
                        >
                          <ArrowRight size={17} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!shipments.length && (
              <div className={styles.empty}>
                <Package size={34} />
                <h3>Your next journey starts here.</h3>
                <p>Shipments linked to your account will appear here.</p>
                <Link href="/contact">
                  Contact our team <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </section>
          <ShipmentOverview total={total} statuses={statuses} />
        </div>
        <div className={`${styles.overviewGrid} ${styles.customerLower}`}>
          <section className={styles.bookingsCard} id="updates">
            <div className={styles.cardHeading}>
              <h2>Your updates</h2>
              <Bell size={21} />
            </div>
            {notifications.length ? (
              <div className={styles.updatesList}>
                {notifications.map((item) => (
                  <article className={styles.updateItem} key={item.id}>
                    <span className={styles.updateDot} data-read={item.read} />
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.message}</p>
                      <time dateTime={item.createdAt.toISOString()}>
                        {item.createdAt.toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          timeZone: "Asia/Kolkata",
                        })}
                      </time>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className={styles.empty}>
                <Bell size={30} />
                <h3>You’re all caught up.</h3>
                <p>New shipment updates will appear here.</p>
              </div>
            )}
          </section>
          <section className={styles.shipmentsCard} id="account">
            <h2>Your account</h2>
            <p className={styles.cardDescription}>
              Your details, in one place.
            </p>
            <dl className={styles.accountDetails}>
              <div>
                <dt>Name</dt>
                <dd>{user.name}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
              {user.company && (
                <div>
                  <dt>Company</dt>
                  <dd>{user.company}</dd>
                </div>
              )}
              <div>
                <dt>Workspace</dt>
                <dd>Customer</dd>
              </div>
            </dl>
            <Link className={styles.customerHelp} href="/contact">
              Need a hand? Contact our team <ArrowRight size={15} />
            </Link>
          </section>
        </div>
        <p className={styles.recordNote}>
          <ShieldCheck size={14} />
          Only records linked to your account are shown.
        </p>
      </div>
    </div>
  );
}
