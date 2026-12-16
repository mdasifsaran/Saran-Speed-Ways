"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { transitions } from "@/lib/permissions";
export function BookingActions({
  id,
  status,
  role,
  vehicles,
  drivers,
}: {
  id: string;
  status: string;
  role: string;
  vehicles: { id: string; registration: string }[];
  drivers: { id: string; name: string }[];
}) {
  const router = useRouter(),
    [error, setError] = useState(""),
    [pending, setPending] = useState(false),
    [next, setNext] = useState("");
  const choices = (transitions[status] ?? []).filter((x) =>
    role === "CUSTOMER"
      ? status === "PENDING" && x === "CANCELLED"
      : role === "DRIVER"
        ? [
            "PICKED_UP",
            "IN_TRANSIT",
            "AT_ORIGIN_HUB",
            "AT_DESTINATION_HUB",
            "OUT_FOR_DELIVERY",
            "DELIVERED",
            "FAILED_DELIVERY",
          ].includes(x)
        : true,
  );
  if (!choices.length) return null;
  return (
    <div className="card spacer">
      <h3>Update shipment</h3>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!confirm("Save this shipment status update?")) return;
          setPending(true);
          setError("");
          const d = Object.fromEntries(new FormData(e.currentTarget));
          try {
            const r = await fetch("/api/bookings/" + id, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(d),
              }),
              j = await r.json();
            if (!r.ok) throw new Error(j.error);
            router.refresh();
            setNext("");
          } catch (e) {
            setError((e as Error).message);
          }
          setPending(false);
        }}
      >
        <div className="form-grid">
          <label className="field">
            New status
            <select
              name="status"
              required
              value={next}
              onChange={(e) => setNext(e.target.value)}
            >
              <option value="">Select status</option>
              {choices.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Recorded location
            <input name="location" required />
          </label>
          <label className="field wide">
            Update description
            <input name="description" required />
          </label>
          {next === "VEHICLE_ASSIGNED" && (
            <>
              <label className="field">
                Vehicle
                <select name="vehicleId" required>
                  <option value="">Select available vehicle</option>
                  {vehicles.map((v) => (
                    <option value={v.id} key={v.id}>
                      {v.registration}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Driver
                <select name="driverId" required>
                  <option value="">Select available driver</option>
                  {drivers.map((d) => (
                    <option value={d.id} key={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          {next === "DELIVERED" && (
            <>
              <label className="field">
                Receiver name
                <input name="receiver" required />
              </label>
              <label className="field">
                Receiver typed acknowledgement
                <input
                  name="signature"
                  required
                  placeholder="Receiver’s signed acknowledgement"
                />
              </label>
            </>
          )}
        </div>
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        <button className="btn spacer" disabled={pending}>
          {pending ? "Saving…" : "Save status update"}
        </button>
      </form>
    </div>
  );
}
