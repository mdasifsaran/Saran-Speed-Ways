import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Headphones,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";

const benefits = [
  {
    Icon: ShieldCheck,
    title: "Care in every movement",
    description: "Handling requirements recorded with every booking.",
  },
  {
    Icon: MapPin,
    title: "Visibility that matters",
    description: "Timestamped shipment updates from your operations team.",
  },
  {
    Icon: Headphones,
    title: "People behind the process",
    description: "A dedicated support team for questions and follow-up.",
  },
];

export function PartnerNetwork() {
  return (
    <section
      className="partner-network"
      id="transport-network"
      aria-labelledby="partner-network-title"
    >
      <div className="container partner-network-layout">
        <div className="partner-story">
          <span className="partner-eyebrow">
            A partner you can count on <i aria-hidden="true" />
          </span>
          <h2 id="partner-network-title">
            We carry your cargo.
            <br />
            And your{" "}
            <span>
              confidence.
              <svg
                viewBox="0 0 300 22"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0 16 Q155 -7 300 10 Q160 3 26 22Z" />
              </svg>
            </span>
          </h2>
          <p className="partner-intro">
            Good logistics starts with understanding your business. From the
            first enquiry to final delivery, our process keeps the details
            connected.
          </p>
          <ul className="partner-benefits">
            {benefits.map(({ Icon, title, description }) => (
              <li key={title}>
                <span className="partner-benefit-icon">
                  <Icon size={27} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="partner-fleet-art" aria-hidden="true">
            <Image
              src="/media/network/saran-fleet.png"
              alt=""
              fill
              sizes="(max-width: 800px) 100vw, 700px"
            />
          </div>
        </div>
        <div
          className="transport-network-card"
          aria-labelledby="transport-network-title"
        >
          <span className="partner-eyebrow">
            Our transportation network <i aria-hidden="true" />
          </span>
          <h2 id="transport-network-title">
            Connecting your
            <br />
            next destination<span>.</span>
          </h2>
          <p className="transport-network-intro">
            Plan the route. Confirm the capacity. Keep your goods moving.
          </p>
          <ol className="transport-route-list">
            {[
              { Icon: MapPin, label: "Your pickup location" },
              { Icon: Truck, label: "Coordinated road movement" },
              { Icon: CheckCircle2, label: "Your delivery destination" },
            ].map(({ Icon, label }) => (
              <li key={label}>
                <span>{label}</span>
                <span className="transport-route-icon">
                  <Icon size={23} strokeWidth={1.8} aria-hidden="true" />
                </span>
              </li>
            ))}
          </ol>
          <p className="transport-service-note">
            Serviceability and delivery schedules are confirmed with your
            quotation.
          </p>
          <Link href="/network" className="transport-network-link">
            Explore our network <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    </section>
  );
}
