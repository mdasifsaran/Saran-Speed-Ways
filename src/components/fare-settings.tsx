"use client";

import { useState } from "react";
import {
  type FareSettings,
  type FareVehicle,
  calculateFare,
  fareSettingsSchema,
  formatFare,
} from "@/lib/fare";
import { PortalLink as Link } from "./portal-link";
import styles from "./fare.module.css";

const amounts = [
  ["perKm", "Rate per km (₹)"],
  ["baseFare", "Base fare (₹)"],
  ["minimumFare", "Minimum transport fare (₹)"],
  ["loading", "Loading charge (₹)"],
  ["unloading", "Unloading charge (₹)"],
] as const;
export function FareSettingsForm({ initial }: { initial: FareSettings }) {
  const [settings, setSettings] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [previewKm, setPreviewKm] = useState("100");
  function updateVehicle(index: number, values: Partial<FareVehicle>) {
    setSettings((s) => ({
      ...s,
      vehicles: s.vehicles.map((v, i) =>
        i === index ? { ...v, ...values } : v,
      ),
    }));
  }
  return (
    <form
      onChange={() => {
        setSuccess("");
        setError("");
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (pending) return;
        const parsed = fareSettingsSchema.safeParse(settings);
        if (!parsed.success) {
          setError(parsed.error.issues.map((i) => i.message).join(" "));
          return;
        }
        setPending(true);
        setError("");
        setSuccess("");
        try {
          const res = await fetch("/api/fare-settings", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(parsed.data),
          });
          const result = await res.json();
          if (!res.ok)
            throw new Error(result.error || "Unable to save fare settings.");
          setSuccess(result.message);
        } catch (e) {
          setError(
            e instanceof Error ? e.message : "Unable to save fare settings.",
          );
        } finally {
          setPending(false);
        }
      }}
    >
      <fieldset className={styles.fields} disabled={pending}>
        <legend className="faq-sr-only">Manage fare rates</legend>
        <div className={styles.panel}>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(e) =>
                setSettings({ ...settings, enabled: e.target.checked })
              }
            />{" "}
            Enable public fare estimates
          </label>
          <div className={styles.adminGrid}>
            <label className="field">
              Tax on subtotal (%)
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                required
                value={settings.taxPercent}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    taxPercent: Number(e.target.value),
                  })
                }
              />
            </label>
            <label className="field">
              Preview distance (km)
              <input
                type="number"
                min="0.01"
                max="10000"
                step="0.01"
                value={previewKm}
                onChange={(e) => setPreviewKm(e.target.value)}
              />
            </label>
          </div>
          <p className={styles.hint}>
            Transport fare = higher of (base fare + km × rate) or minimum fare.
            Selected loading/unloading and route toll are added, then tax
            applies to the subtotal. Amounts round to two decimal places.
          </p>
          <p className={styles.hint}>
            Manage saved distances and tolls in{" "}
            <Link href="/portal/routes">Routes</Link>. Routes apply in the
            displayed direction. Custom distances exclude toll.{" "}
            <a href="/quote" target="_blank" rel="noreferrer">
              Open public calculator ↗
            </a>
          </p>
        </div>
        {settings.vehicles.map((v, index) => {
          let preview: number | null = null;
          try {
            preview = calculateFare(
              {
                ...settings,
                enabled: true,
                vehicles: [{ ...v, enabled: true }],
              },
              v.id,
              Number(previewKm),
            ).total;
          } catch {
            /* Incomplete input has no preview. */
          }
          return (
            <div className={styles.panel} key={v.id}>
              <div className={styles.cardHeader}>
                <h2>Rate {index + 1}</h2>
                <button
                  type="button"
                  className="btn secondary small"
                  disabled={settings.vehicles.length === 1}
                  onClick={() =>
                    setSettings({
                      ...settings,
                      vehicles: settings.vehicles.filter((_, i) => i !== index),
                    })
                  }
                >
                  Remove rate
                </button>
              </div>
              <div className={styles.adminGrid}>
                <label className="field">
                  Vehicle / service name
                  <input
                    value={v.name}
                    required
                    maxLength={80}
                    onChange={(e) =>
                      updateVehicle(index, { name: e.target.value })
                    }
                  />
                </label>
                {amounts.map(([key, label]) => (
                  <label className="field" key={key}>
                    {label}
                    <input
                      type="number"
                      min={key === "perKm" ? "0.01" : "0"}
                      max="1000000"
                      step="0.01"
                      required
                      value={v[key]}
                      onChange={(e) =>
                        updateVehicle(index, { [key]: Number(e.target.value) })
                      }
                    />
                  </label>
                ))}
              </div>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={v.enabled}
                  onChange={(e) =>
                    updateVehicle(index, { enabled: e.target.checked })
                  }
                />{" "}
                Show this rate to customers
              </label>
              {preview !== null && (
                <div className={styles.route}>
                  <strong>
                    Preview: {previewKm} km → {formatFare(preview)}
                  </strong>
                  <small>
                    Includes base/minimum and tax. Excludes loading, unloading
                    and toll. Preview includes unsaved edits.
                  </small>
                </div>
              )}
            </div>
          );
        })}
        <div className="button-row">
          <button
            type="button"
            className="btn secondary"
            disabled={settings.vehicles.length >= 30}
            onClick={() =>
              setSettings({
                ...settings,
                vehicles: [
                  ...settings.vehicles,
                  {
                    id: crypto.randomUUID(),
                    name: "",
                    enabled: true,
                    perKm: 10,
                    baseFare: 0,
                    minimumFare: 0,
                    loading: 0,
                    unloading: 0,
                  },
                ],
              })
            }
          >
            + Add vehicle rate
          </button>
          <button className="btn" disabled={pending}>
            {pending ? "Saving…" : "Save fare settings"}
          </button>
        </div>
      </fieldset>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {success && (
        <p role="status" className={styles.success}>
          {success}
        </p>
      )}
    </form>
  );
}
