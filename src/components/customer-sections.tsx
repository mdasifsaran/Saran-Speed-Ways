import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  History,
  Package,
  Truck,
} from "lucide-react";
import { statusColors, statusLabel } from "./shipment-overview";
import styles from "./admin-dashboard.module.css";

export type CustomerShipment = {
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
export type CustomerUpdate = {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
};
type CustomerBooking = {
  id: string;
  number: string;
  createdAt: Date;
  pickupCity: string;
  deliveryCity: string;
  status: string;
  demo: boolean;
  packages: number;
  shipment: { lrNumber: string } | null;
};
export function trackingHref(number: string) {
  return "/app/tracking?" + new URLSearchParams({ tracking: number });
}
function date(value: Date) {
  return value.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}
function Status({ value }: { value: string }) {
  return (
    <span
      className={styles.status}
      style={{
        color: statusColors[value] ?? "#526780",
        background: `${statusColors[value] ?? "#8295ad"}18`,
      }}
    >
      {statusLabel(value)}
    </span>
  );
}
export function CustomerPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.dashboard} data-customer-page="true">
      <section className={styles.hero}>
        <div className={styles.heroImage} aria-hidden="true" />
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>YOUR CUSTOMER SPACE</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <Link href="/app/dashboard" className={styles.customerBack}>
          <ArrowLeft size={17} />
          Overview
        </Link>
      </section>
      <div className={styles.dashboardBody}>{children}</div>
    </div>
  );
}
export function CustomerShipments({
  shipments,
  preview = false,
}: {
  shipments: CustomerShipment[];
  preview?: boolean;
}) {
  return (
    <section className={styles.bookingsCard} data-mobile-records="true">
      <div className={styles.cardHeading}>
        <h2>{preview ? "Recent shipments" : "Your shipments"}</h2>
        {preview && (
          <Link href="/app/shipments">
            View all <ArrowRight size={17} />
          </Link>
        )}
      </div>
      <div className={styles.mobileRecords}>
        {shipments.map((shipment) => (
          <Link
            key={shipment.id}
            href={trackingHref(shipment.lrNumber)}
            className={styles.mobileRecord}
          >
            <span
              className={styles.mobileRecordIcon}
              data-status={shipment.booking.status}
            >
              {shipment.booking.status === "DELIVERED" ? (
                <CheckCircle2 size={22} />
              ) : (
                <Truck size={22} />
              )}
            </span>
            <div>
              <strong>{shipment.lrNumber}</strong>
              <Status value={shipment.booking.status} />
              <p>
                {shipment.booking.pickupCity} → {shipment.booking.deliveryCity}
              </p>
              <small>
                {date(shipment.createdAt)}
                {shipment.booking.demo ? " · DEMO" : ""}
              </small>
            </div>
            <ChevronRight size={18} />
          </Link>
        ))}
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
                  <Link href={trackingHref(shipment.lrNumber)}>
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
                  <Status value={shipment.booking.status} />
                </td>
                <td>{date(shipment.createdAt)}</td>
                <td>
                  <Link
                    aria-label={`Track ${shipment.lrNumber}`}
                    href={trackingHref(shipment.lrNumber)}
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
  );
}
export function CustomerUpdates({
  notifications,
}: {
  notifications: CustomerUpdate[];
}) {
  return (
    <section className={styles.bookingsCard}>
      <div className={styles.cardHeading}>
        <h2>Your updates</h2>
        <Bell size={21} />
      </div>
      {notifications.length ? (
        <div className={styles.updatesList}>
          {notifications.map((item) => (
            <article className={styles.updateItem} key={item.id}>
              <span className={styles.updateDot} data-read={item.read} />
              <span className={styles.mobileUpdateIcon}>
                <Bell size={20} />
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.message}</p>
                <time dateTime={item.createdAt.toISOString()}>
                  {date(item.createdAt)}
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
  );
}
export function CustomerBookingHistory({
  bookings,
}: {
  bookings: CustomerBooking[];
}) {
  return (
    <section className={styles.bookingsCard} data-mobile-records="true">
      <div className={styles.cardHeading}>
        <h2>Your Booking History</h2>
        <History size={22} />
      </div>
      <div className={styles.mobileRecords}>
        {bookings.map((booking) => (
          <article key={booking.id} className={styles.mobileRecord}>
            <span
              className={styles.mobileRecordIcon}
              data-status={booking.status}
            >
              <Package size={22} />
            </span>
            <div>
              <strong>{booking.number}</strong>
              <Status value={booking.status} />
              <p>
                {booking.pickupCity} → {booking.deliveryCity}
              </p>
              <small>
                {booking.packages} packages · {date(booking.createdAt)}
                {booking.demo ? " · DEMO" : ""}
              </small>
              {booking.shipment ? (
                <Link
                  href={trackingHref(booking.shipment.lrNumber)}
                  className={styles.mobileTrackLink}
                >
                  Track shipment <ArrowRight size={14} />
                </Link>
              ) : (
                <small>Tracking will appear when a shipment is assigned.</small>
              )}
            </div>
          </article>
        ))}
      </div>
      <div className={styles.tableScroll}>
        <table className={styles.bookingsTable}>
          <thead>
            <tr>
              <th>Booking reference</th>
              <th>Booking date</th>
              <th>Journey</th>
              <th>Packages</th>
              <th>Status</th>
              <th>Tracking</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>
                  <strong>{booking.number}</strong>
                  {booking.demo && <small className={styles.demo}>DEMO</small>}
                </td>
                <td>{date(booking.createdAt)}</td>
                <td>
                  {booking.pickupCity} → {booking.deliveryCity}
                </td>
                <td>{booking.packages}</td>
                <td>
                  <Status value={booking.status} />
                </td>
                <td>
                  {booking.shipment ? (
                    <Link
                      href={trackingHref(booking.shipment.lrNumber)}
                      className={styles.customerHelp}
                    >
                      {booking.shipment.lrNumber}
                      <ArrowRight size={15} />
                    </Link>
                  ) : (
                    <span className={styles.cardDescription}>
                      Not assigned yet
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!bookings.length && (
        <div className={styles.empty}>
          <History size={34} />
          <h3>No bookings yet.</h3>
          <p>
            Your bookings will appear here, including completed and cancelled
            journeys.
          </p>
          <Link href="/contact">
            Contact our team <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </section>
  );
}
export function CustomerPagination({
  path,
  page,
  pages,
  total,
  query,
}: {
  path: string;
  page: number;
  pages: number;
  total: number;
  query?: string;
}) {
  if (!total) return null;
  return (
    <nav className={styles.customerPagination} aria-label="Pagination">
      <span>
        {total.toLocaleString("en-IN")} records · Page {page} of {pages}
      </span>
      <div>
        {page > 1 && (
          <Link href={`${path}?${query ? query + "&" : ""}page=${page - 1}`}>
            <ArrowLeft size={15} />
            Previous
          </Link>
        )}
        {page < pages && (
          <Link href={`${path}?${query ? query + "&" : ""}page=${page + 1}`}>
            Next
            <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </nav>
  );
}
