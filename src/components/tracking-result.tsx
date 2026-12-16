"use client";
import { MapPin, PackageCheck, CalendarClock, ArrowRight } from "lucide-react";
import { ShareTracking } from "./share-tracking";
export type TrackingData = {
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
export function TrackingResult({ data }: { data: TrackingData }) {
  return (
    <div className="home-tracking-result" aria-label="Shipment tracking result">
      <div className="tracking-result-heading">
        <div>
          <span className="tracking-result-label">YOUR SHIPMENT</span>
          <h3>
            <PackageCheck size={25} aria-hidden="true" />
            {data.lrNumber}
          </h3>
        </div>
        <span className={`badge ${data.booking.status}`}>
          {data.booking.status.replaceAll("_", " ")}
        </span>
      </div>
      {data.booking.demo && (
        <p className="notice">
          Demonstration shipment — not a live customer consignment.
        </p>
      )}
      <div className="tracking-result-route">
        <span>
          <MapPin size={18} />
          {data.booking.pickupCity}
        </span>
        <ArrowRight size={20} />
        <span>
          <MapPin size={18} />
          {data.booking.deliveryCity}
        </span>
      </div>
      <p className="tracking-result-eta">
        <CalendarClock size={17} />
        Expected delivery:{" "}
        {data.booking.expectedDelivery
          ? new Date(data.booking.expectedDelivery).toLocaleDateString("en-IN")
          : "Awaiting confirmation"}
      </p>
      <ol className="tracking-result-timeline">
        {data.tracking.map((item, index) => (
          <li key={`${item.createdAt}-${index}`}>
            <span className="tracking-event-dot" />
            <div>
              <strong>{item.status.replaceAll("_", " ")}</strong>
              <span>
                {item.location} ·{" "}
                {new Date(item.createdAt).toLocaleString("en-IN")}
              </span>
              <p>{item.description}</p>
            </div>
          </li>
        ))}
      </ol>
      {!data.tracking.length && (
        <p className="muted">
          Shipment confirmed. The first movement update will appear here when
          recorded.
        </p>
      )}
      <div className="tracking-result-footer">
        <p>{data.gps.message}</p>
        <ShareTracking number={data.lrNumber} />
      </div>
    </div>
  );
}
