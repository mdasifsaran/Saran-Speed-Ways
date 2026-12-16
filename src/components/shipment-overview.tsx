import styles from "./admin-dashboard.module.css";
export const statusColors: Record<string, string> = {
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
export const statusLabel = (status: string) =>
  status
    .toLowerCase()
    .split("_")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");

export function ShipmentOverview({
  total,
  statuses,
}: {
  total: number;
  statuses: { status: string; _count: number }[];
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
  return (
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
                <strong>{((item._count / total) * 100).toFixed(1)}%</strong>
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
  );
}
