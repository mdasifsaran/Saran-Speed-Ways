"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  ChevronDown,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { type FareCatalog, type FareEstimate, formatFare } from "@/lib/fare";
import { ContactEnquiryForm } from "./contact-enquiry-form";
import { FareServicePicker } from "./fare-service-picker";
import styles from "./fare.module.css";

export function FareBreakdown({ estimate }: { estimate: FareEstimate }) {
  const lines: [string, number | null][] = [
    ["Base fare", estimate.baseFare],
    [
      `${estimate.distance} km × ${formatFare(estimate.perKm)}/km`,
      estimate.distanceCharge,
    ],
    ...(estimate.minimumAdjustment > 0
      ? [
          [
            `Minimum fare adjustment (${formatFare(estimate.minimumFare)})`,
            estimate.minimumAdjustment,
          ] as [string, number],
        ]
      : []),
    ["Loading", estimate.loading],
    ["Unloading", estimate.unloading],
    ["Toll", estimate.route ? estimate.toll : null],
    ["Subtotal", estimate.subtotal],
    [`Tax (${estimate.taxPercent}%)`, estimate.tax],
  ];
  return (
    <>
      <div className={styles.fareTotal}>
        <span>Estimated total</span>
        <strong>{formatFare(estimate.total)}</strong>
        <small>
          {estimate.distance.toLocaleString("en-IN")} km ·{" "}
          {formatFare(estimate.perKm)} per km
        </small>
      </div>
      <p className={styles.breakdownTitle}>Fare breakdown</p>
      <dl className={styles.breakdown}>
        {lines.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {value === null ? (
                <span className={styles.excluded}>Not included</span>
              ) : (
                formatFare(value)
              )}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function FareCalculator({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const [catalog, setCatalog] = useState<FareCatalog | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [reload, setReload] = useState(0);
  const [vehicleId, setVehicleId] = useState("");
  const [routeId, setRouteId] = useState("");
  const [distance, setDistance] = useState("");
  const [loading, setLoading] = useState(false);
  const [unloading, setUnloading] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [estimate, setEstimate] = useState<FareEstimate | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/fare", { cache: "no-store", signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok)
          throw new Error("Rates could not be loaded. Please try again.");
        setCatalog(data);
        setVehicleId(data.settings.vehicles[0]?.id ?? "");
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingCatalog(false);
      });
    return () => controller.abort();
  }, [reload]);
  const route = catalog?.routes.find((r) => r.id === routeId);
  const vehicle = catalog?.settings.vehicles.find((v) => v.id === vehicleId);
  const available = catalog?.settings.enabled && !!vehicle;
  const message = estimate
    ? `Please confirm this transport estimate:\nVehicle: ${estimate.vehicle}\nRoute: ${estimate.route ?? "Custom route (pickup and delivery to be confirmed)"}\nDistance: ${estimate.distance} km\nRate: ${formatFare(estimate.perKm)}/km\nBase: ${formatFare(estimate.baseFare)}; distance: ${formatFare(estimate.distanceCharge)}; minimum adjustment: ${formatFare(estimate.minimumAdjustment)}\nLoading: ${formatFare(estimate.loading)}; unloading: ${formatFare(estimate.unloading)}; toll: ${estimate.route ? formatFare(estimate.toll) : "not included"}\nTax: ${estimate.taxPercent}% (${formatFare(estimate.tax)})\nEstimated total: ${formatFare(estimate.total)}\nEstimated at: ${estimate.estimatedAt}\nPickup / delivery locations and goods: `
    : "";
  return (
    <div className={styles.layout}>
      <section
        className={`${styles.panel} ${styles.calculatorPanel}`}
        aria-labelledby="fare-details-title"
      >
        <div className={styles.panelHeader}>
          <span className={styles.panelIcon}>
            <MapPin size={21} aria-hidden="true" />
          </span>
          <div>
            <Heading className={styles.panelTitle} id="fare-details-title">
              Shipment details
            </Heading>
            <p className={styles.muted}>A few details. A clear estimate.</p>
          </div>
        </div>
        {loadingCatalog ? (
          <p role="status">Loading current rates…</p>
        ) : !catalog ? (
          <div role="alert">
            <p>{error}</p>
            <button
              className="btn secondary"
              onClick={() => {
                setError("");
                setLoadingCatalog(true);
                setReload(reload + 1);
              }}
            >
              Try again
            </button>
            <p>
              <Link href="/contact#enquiry">Request a quotation</Link>
            </p>
          </div>
        ) : !available ? (
          <p>
            Online estimates are temporarily unavailable.{" "}
            <Link href="/contact#enquiry">
              Request a quotation from our team.
            </Link>
          </p>
        ) : (
          <form
            onChange={() => {
              setEstimate(null);
              setError("");
            }}
            onSubmit={async (event) => {
              event.preventDefault();
              if (pending) return;
              setPending(true);
              setError("");
              setEstimate(null);
              try {
                const res = await fetch("/api/fare", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    vehicleId,
                    ...(routeId ? { routeId } : { distance: Number(distance) }),
                    loading,
                    unloading,
                  }),
                });
                const result = await res.json();
                if (!res.ok)
                  throw new Error(
                    result.error || "Unable to calculate this fare.",
                  );
                setEstimate(result);
              } catch (e) {
                setError(
                  e instanceof Error
                    ? e.message
                    : "Unable to calculate this fare. Please try again.",
                );
              } finally {
                setPending(false);
              }
            }}
          >
            <fieldset
              disabled={pending}
              className={`${styles.fields} ${styles.calculatorFields}`}
            >
              <legend className="faq-sr-only">Fare details</legend>
              <FareServicePicker
                vehicles={catalog.settings.vehicles}
                value={vehicleId}
                disabled={pending}
                onChange={(id) => {
                  setVehicleId(id);
                  setEstimate(null);
                  setError("");
                }}
              />
              <div className={styles.formGrid}>
                <label className={styles.field}>
                  Route
                  <span className={styles.selectWrap}>
                    <select
                      value={routeId}
                      onChange={(e) => setRouteId(e.target.value)}
                    >
                      <option value="">Enter distance manually</option>
                      {catalog.routes.map((r) => (
                        <option value={r.id} key={r.id}>
                          {r.origin} → {r.destination} ({r.distance} km)
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={17} aria-hidden="true" />
                  </span>
                </label>
                <label className={styles.field}>
                  Road distance
                  <span className={styles.distanceWrap}>
                    <input
                      type="number"
                      min="0.01"
                      max="10000"
                      step="0.01"
                      placeholder="e.g. 100"
                      value={route ? route.distance : distance}
                      readOnly={!!route}
                      onChange={(e) => setDistance(e.target.value)}
                      required
                      aria-describedby="fare-distance-note"
                    />
                    <span>km</span>
                  </span>
                </label>
              </div>
              {route ? (
                <div className={styles.route} id="fare-distance-note">
                  <strong>
                    {route.origin} → {route.destination}
                  </strong>
                  <span>
                    {route.distance} km · Toll {formatFare(route.toll)}
                  </span>
                  <small>
                    Distance and toll set by our operations team for this
                    direction.
                  </small>
                </div>
              ) : (
                <p className={styles.hint} id="fare-distance-note">
                  Enter the one-way road distance. Toll is confirmed separately.
                </p>
              )}
              <div>
                <p className={styles.optionsTitle}>Optional handling</p>
                <div className={styles.handlingOptions}>
                  <label className={styles.check}>
                    <input
                      type="checkbox"
                      checked={loading}
                      onChange={(e) => setLoading(e.target.checked)}
                    />{" "}
                    <span>
                      Loading <strong>{formatFare(vehicle.loading)}</strong>
                    </span>
                  </label>
                  <label className={styles.check}>
                    <input
                      type="checkbox"
                      checked={unloading}
                      onChange={(e) => setUnloading(e.target.checked)}
                    />{" "}
                    <span>
                      Unloading <strong>{formatFare(vehicle.unloading)}</strong>
                    </span>
                  </label>
                </div>
              </div>
              {(vehicle.baseFare > 0 ||
                vehicle.minimumFare > 0 ||
                catalog.settings.taxPercent > 0) && (
                <p className={styles.hint}>
                  Base: {formatFare(vehicle.baseFare)} · Minimum:{" "}
                  {formatFare(vehicle.minimumFare)} · Tax:{" "}
                  {catalog.settings.taxPercent}%
                </p>
              )}
              <button className={styles.calculateButton} disabled={pending}>
                <Calculator size={18} />{" "}
                {pending ? "Calculating…" : "Calculate fare"}
                <ArrowRight size={18} />
              </button>
              <p className={styles.formNote}>
                <ShieldCheck size={15} aria-hidden="true" /> No payment required
                to get an estimate
              </p>
            </fieldset>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
          </form>
        )}
      </section>
      <section
        className={`${styles.panel} ${styles.summary}`}
        aria-labelledby="fare-summary-title"
        aria-live="polite"
        aria-busy={pending}
      >
        <div className={styles.summaryHeader}>
          <Heading className={styles.panelTitle} id="fare-summary-title">
            Your fare estimate
          </Heading>
          <span className={styles.estimateBadge}>Estimate</span>
        </div>
        {estimate ? (
          <>
            <p className={styles.muted}>
              {estimate.vehicle}
              {estimate.route ? ` · ${estimate.route}` : ""}
            </p>
            <FareBreakdown estimate={estimate} />
            <p className={`${styles.hint} ${styles.estimateNote}`}>
              {estimate.route
                ? "Toll uses the saved route amount."
                : "Toll will be confirmed separately."}{" "}
              Storage, parking, waiting, insurance and special handling are
              excluded. Final fare and availability are confirmed before
              booking.
            </p>
            <details className={styles.enquiry} key={JSON.stringify(estimate)}>
              <summary>
                Request this quotation <ArrowRight size={17} />
              </summary>
              <p className={styles.muted}>
                Your estimate is included below. Add pickup, delivery and goods
                details before sending.
              </p>
              <ContactEnquiryForm
                initialMessage={message}
                initialSubject="Transport quotation"
              />
            </details>
          </>
        ) : (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>
              <Truck size={34} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <p className={styles.emptyTitle}>Your estimate starts here</p>
            <p>
              Add your distance and select Calculate fare to see your total and
              a full breakdown.
            </p>
            {vehicle && (
              <strong>Current rate: {formatFare(vehicle.perKm)}/km</strong>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
