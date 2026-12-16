"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { homeTrackingPath } from "@/lib/login-return";
import { TrackingResult, type TrackingData } from "./tracking-result";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  CircleAlert,
  House,
  LockKeyhole,
  MapPin,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";

export function ShipmentEntry({
  signedIn = false,
  initial = "",
  customerName,
}: {
  signedIn?: boolean;
  initial?: string;
  customerName?: string;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [number, setNumber] = useState(initial);
  const [request, setRequest] = useState({ number: initial, attempt: 0 });
  const [data, setData] = useState<TrackingData | null>(null);
  const [loading, setLoading] = useState(!!initial && signedIn);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!signedIn || !request.number) return;
    const controller = new AbortController();
    fetch("/api/tracking/" + encodeURIComponent(request.number), {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.error ?? "Unable to load this shipment.");
        setData(result);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [signedIn, request]);
  return (
    <section
      className="container shipment-entry-section"
      id="shipment-tracking"
      aria-labelledby="shipment-entry-title"
    >
      <div className="shipment-entry-card">
        <div className="shipment-entry-main">
          <div className="shipment-entry-copy">
            <div className="shipment-entry-art" aria-hidden="true">
              <Image
                src="/media/tracking/saran-truck.png"
                alt=""
                fill
                sizes="(max-width: 800px) 90vw, 520px"
              />
            </div>
            <div className="shipment-entry-eyebrow">
              <span className="shipment-entry-symbol">
                <Box size={22} strokeWidth={1.7} />
              </span>
              SHIPMENT TRACKING
            </div>
            <h2 id="shipment-entry-title">
              Your shipment.
              <br />
              <span>
                Always in sight.
                <svg
                  viewBox="0 0 260 20"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M2 16 Q120 -3 258 12 Q133 6 2 19Z" />
                </svg>
              </span>
            </h2>
            <p>
              Follow your goods with the latest recorded updates at every stage
              of the journey.
            </p>
          </div>
          <form
            className="shipment-entry-form"
            action="/"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              const value = number.trim();
              if (!value) {
                setError(
                  "Enter the LR or docket number from your booking confirmation.",
                );
                input.current?.focus();
                return;
              }
              if (!signedIn) {
                router.push(
                  "/login?" +
                    new URLSearchParams({
                      callbackUrl: homeTrackingPath(value),
                    }),
                );
                return;
              }
              setError("");
              setData(null);
              setLoading(true);
              setRequest((previous) => ({
                number: value,
                attempt: previous.attempt + 1,
              }));
              window.history.replaceState(null, "", homeTrackingPath(value));
            }}
          >
            {customerName && (
              <p className="tracking-welcome">
                Welcome, {customerName}. Track your shipment below.
              </p>
            )}
            <label htmlFor="shipment-entry-number">LR / Docket Number</label>
            <div className={`shipment-entry-field${error ? " has-error" : ""}`}>
              <Search size={20} aria-hidden="true" />
              <input
                ref={input}
                id="shipment-entry-number"
                name="number"
                placeholder="Enter your LR or docket number"
                value={number}
                onChange={(event) => {
                  setNumber(event.target.value);
                  setError("");
                }}
                maxLength={60}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={!!error}
                aria-describedby={
                  error ? "shipment-entry-error" : "shipment-entry-hint"
                }
                required
              />
            </div>
            {error ? (
              <p
                className="shipment-entry-error"
                id="shipment-entry-error"
                role="alert"
              >
                <CircleAlert size={14} />
                {error}
              </p>
            ) : (
              <p className="shipment-entry-hint" id="shipment-entry-hint">
                {signedIn
                  ? "Enter the LR number linked to your account to view recorded shipment updates."
                  : "Sign in to see the latest status of your shipment, all in one place."}
              </p>
            )}
            <button
              className="shipment-entry-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Finding shipment…" : "Track shipment"}{" "}
              <ArrowRight size={19} />
            </button>
            <div className="shipment-entry-security">
              <span>
                <LockKeyhole size={15} />{" "}
                {signedIn ? (
                  "Signed in · Only your shipments are visible"
                ) : (
                  <>
                    <Link href="/login?callbackUrl=%2Ftracking">
                      Login required
                    </Link>{" "}
                    to view your shipments
                  </>
                )}
              </span>
              <Link href="/contact#enquiry">
                Need help? <ArrowUpRight size={16} />
              </Link>
            </div>
          </form>
        </div>
        {data && <TrackingResult data={data} />}
        <div
          className="shipment-entry-benefits"
          aria-label="Transport services"
        >
          {[
            {
              Icon: Truck,
              title: "Shipment tracking",
              detail: "Latest recorded status",
            },
            {
              Icon: House,
              title: "Door-to-door",
              detail: "Coordinated pickup & delivery",
            },
            {
              Icon: MapPin,
              title: "Stay informed",
              detail: "Shipment updates & notifications",
            },
            {
              Icon: ShieldCheck,
              title: "Secure access",
              detail: "Your shipments, protected",
            },
          ].map(({ Icon, title, detail }) => (
            <div className="shipment-entry-benefit" key={title}>
              <span className="shipment-benefit-icon">
                <Icon size={27} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
