"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  Check,
  ChevronDown,
  Clock3,
  Headphones,
  MapPin,
  Package,
  Route,
  ShieldCheck,
  Truck,
  Weight,
} from "lucide-react";
import { type FareCatalog, type FareEstimate, formatFare } from "@/lib/fare";
import { ContactEnquiryForm } from "./contact-enquiry-form";
import { FareServicePicker } from "./fare-service-picker";
import styles from "./fare.module.css";

export function FareBreakdown({ estimate }: { estimate: FareEstimate }) {
  const transport =
    estimate.baseFare + estimate.distanceCharge + estimate.minimumAdjustment;
  const handling =
    estimate.handlingCharge ?? estimate.loading + estimate.unloading;
  return (
    <>
      <div className={styles.fareTotal}>
        <span>Estimated fare</span>
        <strong>{formatFare(estimate.total)}</strong>
        <small>
          {estimate.distance.toLocaleString("en-IN")} km ·{" "}
          {formatFare(estimate.perKm)} per km
        </small>
      </div>
      <p className={styles.breakdownTitle}>Fare breakdown</p>
      <dl className={styles.breakdown}>
        <div>
          <dt>
            <Truck size={18} aria-hidden="true" /> Transport charges
          </dt>
          <dd>{formatFare(transport)}</dd>
        </div>
        <div>
          <dt>
            <Package size={18} aria-hidden="true" /> Loading &amp; unloading
          </dt>
          <dd>{formatFare(handling)}</dd>
        </div>
        <div>
          <dt>Toll</dt>
          <dd>
            {estimate.route ? (
              formatFare(estimate.toll)
            ) : (
              <span className={styles.excluded}>To be confirmed</span>
            )}
          </dd>
        </div>
        <div>
          <dt>Tax ({estimate.taxPercent}%)</dt>
          <dd>{formatFare(estimate.tax)}</dd>
        </div>
        <div className={styles.totalRow}>
          <dt>Total estimated fare</dt>
          <dd>{formatFare(estimate.total)}</dd>
        </div>
      </dl>
      <details className={styles.rateDetails}>
        <summary>View calculation details</summary>
        <dl className={styles.breakdown}>
          <div>
            <dt>Base fare</dt>
            <dd>{formatFare(estimate.baseFare)}</dd>
          </div>
          <div>
            <dt>
              {estimate.distance} km × {formatFare(estimate.perKm)}
            </dt>
            <dd>{formatFare(estimate.distanceCharge)}</dd>
          </div>
          {estimate.minimumAdjustment > 0 && (
            <div>
              <dt>Minimum fare adjustment</dt>
              <dd>{formatFare(estimate.minimumAdjustment)}</dd>
            </div>
          )}
          {estimate.handlingCharge == null ? (
            <>
              <div>
                <dt>Loading</dt>
                <dd>{formatFare(estimate.loading)}</dd>
              </div>
              <div>
                <dt>Unloading</dt>
                <dd>{formatFare(estimate.unloading)}</dd>
              </div>
            </>
          ) : (
            <div>
              <dt>Your handling estimate</dt>
              <dd>{formatFare(estimate.handlingCharge)}</dd>
            </div>
          )}
          <div>
            <dt>Subtotal before tax</dt>
            <dd>{formatFare(estimate.subtotal)}</dd>
          </div>
        </dl>
      </details>
    </>
  );
}

const materials = [
  "General goods",
  "Household goods",
  "Furniture",
  "Electronics",
  "Machinery & industrial goods",
  "Building materials",
  "Textiles & garments",
  "Food & agricultural goods",
  "Other",
];
const normalize = (value: string) => value.trim().toLowerCase();

export function FareCalculator({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const id = useId();
  const [catalog, setCatalog] = useState<FareCatalog | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [reload, setReload] = useState(0);
  const [vehicleId, setVehicleId] = useState("");
  const [pickup, setPickup] = useState("");
  const [delivery, setDelivery] = useState("");
  const [material, setMaterial] = useState("");
  const [weight, setWeight] = useState("");
  const [unit, setUnit] = useState("kg");
  const [distance, setDistance] = useState("");
  const [loading, setLoading] = useState(false);
  const [unloading, setUnloading] = useState(false);
  const [handlingCharge, setHandlingCharge] = useState("");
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
        if (!controller.signal.aborted) {
          setCatalog(data);
          setVehicleId(data.settings.vehicles[0]?.id ?? "");
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingCatalog(false);
      });
    return () => controller.abort();
  }, [reload]);

  const route = catalog?.routes.find(
    (r) =>
      normalize(r.origin) === normalize(pickup) &&
      normalize(r.destination) === normalize(delivery),
  );
  const vehicle = catalog?.settings.vehicles.find((v) => v.id === vehicleId);
  const available = catalog?.settings.enabled && !!vehicle;
  const origins = [...new Set(catalog?.routes.map((r) => r.origin) ?? [])];
  const destinations = [
    ...new Set(
      catalog?.routes
        .filter((r) => !pickup || normalize(r.origin) === normalize(pickup))
        .map((r) => r.destination) ?? [],
    ),
  ];
  const message = estimate
    ? `Please confirm availability and book this shipment:\nPickup: ${pickup.trim()}\nDelivery: ${delivery.trim()}\nVehicle / service: ${estimate.vehicle}\nGoods: ${material}\nWeight: ${weight} ${unit}\nRoute: ${estimate.route ?? "Custom route"}\nDistance: ${estimate.distance} km\nRate: ${formatFare(estimate.perKm)}/km\nBase: ${formatFare(estimate.baseFare)}; distance charge: ${formatFare(estimate.distanceCharge)}; minimum adjustment: ${formatFare(estimate.minimumAdjustment)}\nLoading & unloading: ${formatFare(estimate.handlingCharge ?? estimate.loading + estimate.unloading)}${estimate.handlingCharge != null ? " (customer-entered estimate, please confirm)" : ""}\nToll: ${estimate.route ? formatFare(estimate.toll) : "to be confirmed"}\nTax: ${estimate.taxPercent}% (${formatFare(estimate.tax)})\nEstimated total: ${formatFare(estimate.total)}\nEstimated at: ${estimate.estimatedAt}\nPreferred pickup date / additional instructions: `
    : "";

  return (
    <div className={styles.experience}>
      <div className={styles.calculatorHero}>
        <div className={styles.heroCopy}>
          <span className={styles.heroBrand}>
            <Truck size={21} aria-hidden="true" /> Saran Speed Ways
          </span>
          <p className={styles.heroServices}>
            Complete transport, logistics &amp; courier services
          </p>
          <Heading>Estimate Fare Calculator</Heading>
          <p className={styles.heroTagline}>
            Know your transport cost in seconds.
          </p>
        </div>
        <div className={styles.heroArt} aria-hidden="true">
          <Image
            src="/media/tracking/saran-truck.png"
            alt=""
            fill
            sizes="(max-width: 760px) 100vw, 440px"
          />
          <span>
            <MapPin size={15} /> Every load. Every journey.
          </span>
        </div>
      </div>
      <div className={styles.layout}>
        <section
          className={`${styles.panel} ${styles.calculatorPanel}`}
          aria-labelledby={`${id}-details`}
        >
          <div className={styles.panelHeader}>
            <span className={styles.panelIcon}>
              <MapPin size={21} aria-hidden="true" />
            </span>
            <div>
              <h3 className={styles.panelTitle} id={`${id}-details`}>
                Plan your shipment
              </h3>
              <p className={styles.muted}>Tell us where, what and how much.</p>
            </div>
            <span className={styles.stepBadge}>01 / DETAILS</span>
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
                if (!pickup.trim() || !delivery.trim()) {
                  setError("Enter both pickup and delivery locations.");
                  return;
                }
                setPending(true);
                setError("");
                setEstimate(null);
                try {
                  const res = await fetch("/api/fare", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      vehicleId,
                      ...(route
                        ? { routeId: route.id }
                        : { distance: Number(distance) }),
                      loading,
                      unloading,
                      ...(handlingCharge !== ""
                        ? { handlingCharge: Number(handlingCharge) }
                        : {}),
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
                <div className={styles.locationGrid}>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>
                      <MapPin size={16} aria-hidden="true" /> Pickup location
                    </span>
                    <input
                      list={`${id}-origins`}
                      placeholder="Enter pickup city / area"
                      value={pickup}
                      onChange={(e) => {
                        setPickup(e.target.value);
                        setDistance("");
                      }}
                      maxLength={120}
                      required
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>
                      <MapPin size={16} aria-hidden="true" /> Delivery location
                    </span>
                    <input
                      list={`${id}-destinations`}
                      placeholder="Enter delivery city / area"
                      value={delivery}
                      onChange={(e) => {
                        setDelivery(e.target.value);
                        setDistance("");
                      }}
                      maxLength={120}
                      required
                    />
                  </label>
                </div>
                <datalist id={`${id}-origins`}>
                  {origins.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
                <datalist id={`${id}-destinations`}>
                  {destinations.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
                <FareServicePicker
                  vehicles={catalog.settings.vehicles}
                  value={vehicleId}
                  disabled={pending}
                  onChange={(value) => {
                    setVehicleId(value);
                    setEstimate(null);
                    setError("");
                  }}
                />
                <div className={styles.locationGrid}>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>
                      <Package size={16} aria-hidden="true" /> Goods / material
                      type
                    </span>
                    <span className={styles.selectWrap}>
                      <select
                        value={material}
                        onChange={(e) => setMaterial(e.target.value)}
                        required
                      >
                        <option value="">Select material type</option>
                        {materials.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                      <ChevronDown size={17} aria-hidden="true" />
                    </span>
                  </label>
                  <div className={styles.field}>
                    <label
                      className={styles.fieldLabel}
                      htmlFor={`${id}-weight`}
                    >
                      <Weight size={16} aria-hidden="true" /> Weight / quantity
                    </label>
                    <div className={styles.weightInput}>
                      <input
                        id={`${id}-weight`}
                        type="number"
                        min="0.01"
                        max={unit === "kg" ? "1000000" : "1000"}
                        step="0.01"
                        placeholder="Enter weight"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        required
                      />
                      <select
                        aria-label="Weight unit"
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                      >
                        <option value="kg">KG</option>
                        <option value="tonnes">Tonnes</option>
                      </select>
                    </div>
                  </div>
                </div>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>
                    <Route size={16} aria-hidden="true" /> Distance (approx.){" "}
                    {route && (
                      <span className={styles.autoBadge}>Auto-filled</span>
                    )}
                  </span>
                  <span className={styles.distanceWrap}>
                    <input
                      type="number"
                      min="0.01"
                      max="10000"
                      step="0.01"
                      placeholder="Enter one-way road distance"
                      value={route ? route.distance : distance}
                      readOnly={!!route}
                      onChange={(e) => setDistance(e.target.value)}
                      required
                      aria-describedby={`${id}-distance-note`}
                    />
                    <span>KM</span>
                  </span>
                </label>
                <p className={styles.hint} id={`${id}-distance-note`}>
                  {route
                    ? `Saved route: ${route.origin} → ${route.destination}. Distance and toll (${formatFare(route.toll)}) are set by our team.`
                    : "Saved routes fill the distance automatically. For other locations, enter the one-way road distance; toll is confirmed separately."}
                </p>
                <div>
                  <p className={styles.optionsTitle}>
                    Loading &amp; unloading{" "}
                    <span className={styles.optional}>Optional</span>
                  </p>
                  <div className={styles.handlingOptions}>
                    <label className={styles.check}>
                      <input
                        type="checkbox"
                        checked={loading}
                        disabled={handlingCharge !== ""}
                        onChange={(e) => setLoading(e.target.checked)}
                      />
                      <span>
                        Loading <strong>{formatFare(vehicle.loading)}</strong>
                      </span>
                    </label>
                    <label className={styles.check}>
                      <input
                        type="checkbox"
                        checked={unloading}
                        disabled={handlingCharge !== ""}
                        onChange={(e) => setUnloading(e.target.checked)}
                      />
                      <span>
                        Unloading{" "}
                        <strong>{formatFare(vehicle.unloading)}</strong>
                      </span>
                    </label>
                  </div>
                  <label className={`${styles.field} ${styles.customHandling}`}>
                    Or enter a combined handling estimate (₹)
                    <input
                      type="number"
                      min="0"
                      max="1000000"
                      step="0.01"
                      placeholder="Enter charges (optional)"
                      value={handlingCharge}
                      onChange={(e) => {
                        setHandlingCharge(e.target.value);
                        setLoading(false);
                        setUnloading(false);
                      }}
                      aria-describedby={`${id}-handling-note`}
                    />
                  </label>
                  <p className={styles.hint} id={`${id}-handling-note`}>
                    A combined amount replaces the selected handling charges and
                    is subject to confirmation.
                  </p>
                </div>
                <p className={styles.hint}>
                  Fare uses distance and the selected service rate. Goods and
                  weight help our team confirm vehicle capacity and the final
                  quote.
                </p>
                <button className={styles.calculateButton} disabled={pending}>
                  <Calculator size={19} aria-hidden="true" />
                  {pending ? "Calculating…" : "Get Estimate"}
                  <ArrowRight size={19} aria-hidden="true" />
                </button>
                <p className={styles.formNote}>
                  <ShieldCheck size={15} aria-hidden="true" /> No payment
                  required to get an estimate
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
          aria-labelledby={`${id}-summary`}
          aria-live="polite"
          aria-busy={pending}
        >
          <div className={styles.summaryHeader}>
            <Calculator size={25} aria-hidden="true" />
            <h3 className={styles.panelTitle} id={`${id}-summary`}>
              Estimated Fare
            </h3>
            <span className={styles.estimateBadge}>02 / ESTIMATE</span>
          </div>
          {estimate ? (
            <>
              <p className={styles.routeSummary}>
                <MapPin size={16} aria-hidden="true" />
                {pickup.trim()} <ArrowRight size={14} aria-hidden="true" />{" "}
                {delivery.trim()}
              </p>
              <p className={styles.muted}>
                {estimate.vehicle} · {material} · {weight} {unit}
              </p>
              <FareBreakdown estimate={estimate} />
              <details
                className={styles.enquiry}
                key={JSON.stringify(estimate)}
              >
                <summary>
                  <Check size={21} aria-hidden="true" /> Book Now{" "}
                  <ArrowRight size={18} aria-hidden="true" />
                </summary>
                <p className={styles.muted}>
                  Send your booking enquiry with this estimate. Our team will
                  confirm availability and the final fare.
                </p>
                <ContactEnquiryForm
                  initialMessage={message}
                  initialSubject="Booking enquiry"
                />
              </details>
              <p className={`${styles.hint} ${styles.estimateNote}`}>
                {estimate.route
                  ? "Toll uses the saved route amount."
                  : "Toll will be confirmed separately."}{" "}
                Storage, parking, waiting, insurance and special handling are
                excluded. Final fare and availability are confirmed before
                booking.
              </p>
            </>
          ) : (
            <>
              <div className={`${styles.fareTotal} ${styles.previewTotal}`}>
                <span>Your transport estimate</span>
                <strong>
                  ₹ 0<span> /-</span>
                </strong>
                <small>Complete the details to calculate your fare</small>
              </div>
              <p className={styles.breakdownTitle}>Fare breakdown</p>
              <dl className={`${styles.breakdown} ${styles.previewBreakdown}`}>
                <div>
                  <dt>
                    <Truck size={18} aria-hidden="true" /> Transport charges
                  </dt>
                  <dd>—</dd>
                </div>
                <div>
                  <dt>
                    <Package size={18} aria-hidden="true" /> Loading &amp;
                    unloading
                  </dt>
                  <dd>—</dd>
                </div>
                <div>
                  <dt>Toll &amp; tax</dt>
                  <dd>—</dd>
                </div>
                <div className={styles.totalRow}>
                  <dt>Total estimated fare</dt>
                  <dd>—</dd>
                </div>
              </dl>
              <button className={styles.bookPlaceholder} disabled>
                <Check size={21} aria-hidden="true" /> Book Now
              </button>
              <p className={styles.hint}>
                Get an estimate to continue with a booking enquiry.
              </p>
              <div className={styles.summaryAssurance}>
                <ShieldCheck size={27} aria-hidden="true" />
                <div>
                  <strong>A clearer journey starts here.</strong>
                  <p>
                    Transparent charges, a detailed breakdown and a team ready
                    to help.
                  </p>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
      <div className={styles.benefits}>
        {[
          {
            Icon: ShieldCheck,
            title: "Safe & secure",
            detail: "Care with every load",
          },
          {
            Icon: Clock3,
            title: "Planned delivery",
            detail: "Coordinated for your route",
          },
          {
            Icon: Truck,
            title: "Transparent rates",
            detail: "Know every charge",
          },
          {
            Icon: Headphones,
            title: "Customer support",
            detail: "Here to help you move",
          },
        ].map(({ Icon, title, detail }) => (
          <div key={title}>
            <Icon size={25} aria-hidden="true" />
            <span>
              <strong>{title}</strong>
              <small>{detail}</small>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
