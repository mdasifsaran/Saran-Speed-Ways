"use client";
import { useEffect, useState } from "react";
import { Package, MapPin } from "lucide-react";
import styles from "./native-tracking.module.css";
type Result = {
  lrNumber: string;
  booking: {
    pickupCity: string;
    deliveryCity: string;
    status: string;
    demo: boolean;
    expectedDelivery: string | null;
  };
  tracking: {
    status: string;
    location: string;
    description: string;
    createdAt: string;
  }[];
  gps: { message: string };
};
export function Tracking({
  initial = "",
  compact = false,
}: {
  initial?: string;
  compact?: boolean;
}) {
  const [number, setNumber] = useState(initial),
    [data, setData] = useState<Result | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!initial) return;
    const controller = new AbortController();
    fetch("/api/tracking/" + encodeURIComponent(initial.trim()), {
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        setData(json);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      });
    return () => controller.abort();
  }, [initial]);
  return (
    <>
      {compact && !data && (
        <div className={styles.intro}>
          <div className={styles.parcel}>
            <Package size={70} strokeWidth={1.3} />
            <span>
              <MapPin size={27} fill="currentColor" />
            </span>
          </div>
          <p>
            Enter your tracking number
            <br />
            to see the latest shipment updates.
          </p>
        </div>
      )}
      <form
        className="flex"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          setError("");
          setData(null);
          try {
            const res = await fetch(
              "/api/tracking/" + encodeURIComponent(number.trim()),
            );
            const json = await res.json();
            if (!res.ok) throw new Error(json.error);
            setData(json);
          } catch (e) {
            setError((e as Error).message);
          }
          setLoading(false);
        }}
      >
        <input
          aria-label="LR number"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Enter your LR number"
          required
        />
        <button className="btn navy" disabled={loading}>
          {loading
            ? "Searching…"
            : compact
              ? "Track Now →"
              : "Track shipment →"}
        </button>
      </form>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      {data ? (
        <div className={compact ? styles.result : "spacer"}>
          {data.booking.demo && (
            <div className="notice">
              Demonstration shipment — not a live customer consignment.
            </div>
          )}
          <div className="flex spacer">
            <h3 style={{ fontWeight: 700, fontSize: 20 }}>{data.lrNumber}</h3>
            <span className={"badge " + data.booking.status}>
              {data.booking.status.replaceAll("_", " ")}
            </span>
          </div>
          <p className="spacer">
            <MapPin size={15} style={{ display: "inline" }} />{" "}
            {data.booking.pickupCity} → {data.booking.deliveryCity}
          </p>
          {compact && (
            <div className={styles.journey}>
              <div>
                <span>From</span>
                <strong>{data.booking.pickupCity}</strong>
              </div>
              <div>
                <span>To</span>
                <strong>{data.booking.deliveryCity}</strong>
              </div>
            </div>
          )}
          <p className="muted">
            Expected delivery:{" "}
            {data.booking.expectedDelivery
              ? new Date(data.booking.expectedDelivery).toLocaleDateString()
              : "Awaiting confirmation"}
          </p>
          <div className="timeline">
            {data.tracking.map((t, i) => (
              <div key={i}>
                <strong>{t.status.replaceAll("_", " ")}</strong>
                <p className="muted">
                  {t.location} · {new Date(t.createdAt).toLocaleString()}
                </p>
                <p>{t.description}</p>
              </div>
            ))}
          </div>
          <div className="notice">{data.gps.message}</div>
        </div>
      ) : (
        !error &&
        !compact && (
          <div className="empty">
            <Package size={42} />
            <p>Enter the LR number from your booking confirmation.</p>
            <p className="muted">
              Your shipment’s latest recorded updates will appear here.
            </p>
          </div>
        )
      )}
    </>
  );
}
