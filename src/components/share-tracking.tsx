"use client";
import { homeTrackingPath } from "@/lib/login-return";
import { useState } from "react";
import { Share2, Check } from "lucide-react";
export function ShareTracking({ number }: { number: string }) {
  const [message, setMessage] = useState("");
  return (
    <>
      <button
        className="btn secondary small share-button"
        onClick={async () => {
          const url = new URL(homeTrackingPath(number), window.location.origin);
          try {
            if (navigator.share) {
              await navigator.share({
                title: "Track your SARAN SPEED WAYS shipment",
                text: `Shipment ${number}. Sign in with an account that has access to this shipment.`,
                url: url.toString(),
              });
              setMessage("Tracking link shared.");
            } else {
              await navigator.clipboard.writeText(url.toString());
              setMessage("Tracking link copied.");
            }
          } catch (e) {
            if ((e as Error).name !== "AbortError")
              setMessage(
                "Unable to share automatically. Copy this link: " +
                  url.toString(),
              );
          }
        }}
      >
        {message.startsWith("Tracking") ? (
          <Check size={15} />
        ) : (
          <Share2 size={15} />
        )}
        Share tracking
      </button>
      {message && (
        <span className="muted" role="status">
          {message}
        </span>
      )}
    </>
  );
}
