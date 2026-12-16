"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Minus, Plus } from "lucide-react";
import { bookingSchema } from "@/lib/validation";
import { PortalLink as Link } from "./portal-link";
import styles from "./mobile-booking-form.module.css";

export function MobileBookingForm({
  customers,
}: {
  customers: { value: string; label: string }[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({
    service: "FTL",
    vehicleType: "Truck",
    packages: "1",
    weight: "1000",
    declaredValue: "0",
  });
  const [fragile, setFragile] = useState(false),
    [insurance, setInsurance] = useState(false);
  const [error, setError] = useState(""),
    [pending, setPending] = useState(false),
    [created, setCreated] = useState<{ id: string; number: string } | null>(
      null,
    );
  const update = (key: string, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));
  const label = (key: string) =>
    key.replace(/([A-Z])/g, " $1").replace(/^./, (x) => x.toUpperCase());
  function input(
    key: string,
    title = label(key),
    type = "text",
    optional = false,
  ) {
    return (
      <label className={styles.field} key={key}>
        {title}
        {optional && <small>Optional</small>}
        <input
          name={key}
          value={values[key] ?? ""}
          onChange={(event) => update(key, event.target.value)}
          type={type}
          required={!optional}
          min={
            type === "number"
              ? key === "declaredValue"
                ? "0"
                : "1"
              : undefined
          }
          step={
            type === "number" ? (key === "packages" ? "1" : "any") : undefined
          }
          pattern={key.endsWith("Pin") ? "[0-9]{6}" : undefined}
          maxLength={key.endsWith("Pin") ? 6 : key.endsWith("Phone") ? 18 : 500}
          placeholder={key.endsWith("Pin") ? "6-digit PIN code" : title}
        />
      </label>
    );
  }
  if (created)
    return (
      <div className={styles.success}>
        <CheckCircle2 size={48} />
        <h2>Booking received</h2>
        <p>{created.number}</p>
        <span>Your operations team can now review this booking.</span>
        <Link href={`/portal/bookings/${created.id}`}>
          View booking
          <ArrowRight size={17} />
        </Link>
      </div>
    );
  return (
    <form
      className={styles.form}
      onSubmit={async (event) => {
        event.preventDefault();
        setError("");
        if (step < 2) {
          setStep(step + 1);
          window.scrollTo({ top: 0 });
          return;
        }
        const parsed = bookingSchema.safeParse({
          ...values,
          expectedDelivery: values.expectedDelivery || undefined,
          fragile,
          insurance,
        });
        if (!parsed.success) {
          setError(
            parsed.error.issues
              .map(
                (issue) => `${label(String(issue.path[0]))}: ${issue.message}`,
              )
              .slice(0, 3)
              .join(" · "),
          );
          return;
        }
        setPending(true);
        try {
          const response = await fetch("/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...parsed.data,
              customerId: values.customerId,
            }),
          });
          const data = await response.json();
          if (!response.ok)
            throw new Error(data.error ?? "Unable to submit booking.");
          setCreated({ id: data.id, number: data.number });
          router.refresh();
        } catch (e) {
          setError(
            e instanceof Error ? e.message : "Unable to connect. Please retry.",
          );
        } finally {
          setPending(false);
        }
      }}
    >
      <ol className={styles.steps}>
        {["Details", "Address", "Review"].map((title, index) => (
          <li key={title} data-active={step >= index}>
            <span>{index < step ? "✓" : index + 1}</span>
            {title}
          </li>
        ))}
      </ol>
      {step === 0 && (
        <>
          <h2>Shipment Details</h2>
          <label className={styles.field}>
            Customer
            <select
              required
              value={values.customerId ?? ""}
              onChange={(event) => update("customerId", event.target.value)}
            >
              <option value="">Select customer</option>
              {customers.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <span className={styles.label}>Shipment Type</span>
          <div className={styles.segments}>
            {["FTL", "PTL", "Parcel"].map((service) => (
              <button
                key={service}
                type="button"
                aria-pressed={values.service === service}
                onClick={() => update("service", service)}
              >
                {service}
              </button>
            ))}
          </div>
          {input("goods", "Goods description")}
          {input("category", "Goods category")}
          <label className={styles.field}>
            Weight (kg)
            <span className={styles.stepper}>
              <button
                type="button"
                aria-label="Decrease weight"
                onClick={() =>
                  update(
                    "weight",
                    String(Math.max(1, Number(values.weight) - 100)),
                  )
                }
              >
                <Minus size={18} />
              </button>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={values.weight}
                onChange={(event) => update("weight", event.target.value)}
              />
              <button
                type="button"
                aria-label="Increase weight"
                onClick={() =>
                  update("weight", String(Number(values.weight) + 100))
                }
              >
                <Plus size={18} />
              </button>
            </span>
          </label>
          <div className={styles.two}>
            {input("packages", "Packages", "number")}
            {input("declaredValue", "Declared value (₹)", "number")}
          </div>
          <label className={styles.field}>
            Vehicle type
            <select
              value={values.vehicleType}
              onChange={(event) => update("vehicleType", event.target.value)}
            >
              {["Truck", "Mini Truck", "Container", "Trailer", "Pickup"].map(
                (vehicle) => (
                  <option key={vehicle}>{vehicle}</option>
                ),
              )}
            </select>
          </label>
          {input("pickupDate", "Pickup date", "date")}
          {input("expectedDelivery", "Expected delivery", "date", true)}
        </>
      )}
      {step === 1 && (
        <>
          {["pickup", "delivery"].map((prefix) => (
            <section key={prefix} className={styles.address}>
              <h2>
                {prefix === "pickup" ? "Pickup Address" : "Delivery Address"}
              </h2>
              {input(prefix + "Address", "Street address")}
              <div className={styles.two}>
                {input(prefix + "City", "City")}
                {input(prefix + "State", "State")}
              </div>
              <div className={styles.two}>
                {input(prefix + "Pin", "PIN code")}
                {input(prefix + "Contact", "Contact name")}
              </div>
              {input(prefix + "Phone", "Phone number", "tel")}
            </section>
          ))}
          <label className={styles.field}>
            Instructions<small>Optional</small>
            <textarea
              value={values.instructions ?? ""}
              maxLength={2000}
              onChange={(event) => update("instructions", event.target.value)}
              placeholder="Any special handling instructions?"
            />
          </label>
          <div className={styles.checks}>
            <label>
              <input
                type="checkbox"
                checked={fragile}
                onChange={(event) => setFragile(event.target.checked)}
              />
              Fragile goods
            </label>
            <label>
              <input
                type="checkbox"
                checked={insurance}
                onChange={(event) => setInsurance(event.target.checked)}
              />
              Insurance requested
            </label>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <h2>Review your booking</h2>
          <p className={styles.caption}>
            Check the details before sending this booking to the operations
            team.
          </p>
          <div className={styles.review}>
            <h3>
              {
                customers.find((item) => item.value === values.customerId)
                  ?.label
              }
            </h3>
            <dl>
              {[
                ["Service", values.service],
                ["Goods", `${values.goods} · ${values.category}`],
                ["Load", `${values.weight} kg · ${values.packages} packages`],
                ["Vehicle", values.vehicleType],
                [
                  "From",
                  `${values.pickupAddress}, ${values.pickupCity}, ${values.pickupState} ${values.pickupPin}`,
                ],
                [
                  "Pickup contact",
                  `${values.pickupContact} · ${values.pickupPhone}`,
                ],
                [
                  "To",
                  `${values.deliveryAddress}, ${values.deliveryCity}, ${values.deliveryState} ${values.deliveryPin}`,
                ],
                [
                  "Delivery contact",
                  `${values.deliveryContact} · ${values.deliveryPhone}`,
                ],
                ["Pickup date", values.pickupDate],
                [
                  "Declared value",
                  `₹${Number(values.declaredValue).toLocaleString("en-IN")}`,
                ],
              ].map(([title, value]) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <div className={styles.buttons}>
        {step > 0 && (
          <button
            type="button"
            className={styles.back}
            disabled={pending}
            onClick={() => {
              setStep(step - 1);
              setError("");
            }}
          >
            <ArrowLeft size={17} />
            Back
          </button>
        )}
        <button type="submit" disabled={pending}>
          {pending ? "Submitting…" : step === 2 ? "Submit Booking" : "Continue"}
          <ArrowRight size={17} />
        </button>
      </div>
    </form>
  );
}
