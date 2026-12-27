import { nativeAppRequest } from "@/lib/mobile";
import { redirect } from "next/navigation";
import { publicRead } from "@/lib/public-content";
import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { TruckScene } from "@/components/truck-scene";
import { ShipmentEntry } from "@/components/shipment-entry";
import { HomeServices } from "@/components/home-services";
import { PartnerNetwork } from "@/components/partner-network";
import { ShipmentSteps } from "@/components/shipment-steps";
import { CapacityIndustries } from "@/components/capacity-industries";
import { FareCalculator } from "@/components/fare-calculator";
import fareStyles from "@/components/fare.module.css";
import {
  ArrowRight,
  Truck,
  Package,
  ShieldCheck,
  MapPin,
  CalendarDays,
  ChevronRight,
  Calculator,
} from "lucide-react";
import { db } from "@/lib/db";
import { FAQContact } from "@/components/faq-contact";
import { QuotationBanner } from "@/components/quotation-banner";
export const dynamic = "force-dynamic";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ tracking?: string }>;
}) {
  const query = await searchParams;
  if (await nativeAppRequest())
    redirect(
      "/app/tracking" +
        (query.tracking
          ? "?" + new URLSearchParams({ tracking: query.tracking.slice(0, 60) })
          : ""),
    );
  const initial =
    typeof query.tracking === "string"
      ? query.tracking.trim().slice(0, 60)
      : "";
  const [content, testimonials, faqs, user] = await Promise.all([
    publicRead(
      ".:websiteContent",
      () =>
        db.websiteContent.findFirst({
          where: { slug: "home", status: "PUBLISHED" },
        }),
      null,
    ),
    publicRead(
      ".:testimonial",
      () =>
        db.testimonial.findMany({ where: { status: "PUBLISHED" }, take: 3 }),
      [],
    ),
    publicRead(
      ".:fAQ",
      () => db.fAQ.findMany({ where: { status: "PUBLISHED" }, take: 5 }),
      [],
    ),
    publicRead("public-session", currentUser, null),
  ]);
  return (
    <>
      <section className="hero hero-cinematic">
        <TruckScene cinematic />
        <div className="container hero-layout">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="hero-eyebrow-line" aria-hidden="true" /> YOUR
              BUSINESS. OUR DRIVE.
            </div>
            <h1>
              {content?.title ?? (
                <>
                  Your business.
                  <br />
                  Always{" "}
                  <em>
                    moving.
                    <svg
                      viewBox="0 0 310 24"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path d="M0 17Q115-8 229 9q39 15 81-3-36 29-88 12Q103 2 0 21Z" />
                    </svg>
                  </em>
                </>
              )}
            </h1>
            <p>
              {content?.body ??
                "From a single parcel to a full truckload, we connect your business with the people and places that matter."}
            </p>
            <div className="hero-actions">
              <Link className="btn" href="#estimate-fare">
                <Truck size={20} aria-hidden="true" /> Estimate Fare{" "}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btn secondary" href="/booking">
                <CalendarDays size={20} aria-hidden="true" /> Book
                Transportation <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className="hero-meta">
              <span className="hero-shield">
                <ShieldCheck size={24} aria-hidden="true" />
              </span>
              <span>
                <strong>Dedicated coordination.</strong>
                <br />
                From the first mile to the last.
              </span>
            </div>
          </div>
        </div>
        <div className="hero-journey" aria-label="Transport journey">
          <div className="journey-heading">
            ONE
            <br /> CONNECTED
            <br /> JOURNEY
          </div>
          <div className="journey-stops">
            <div className="journey-stop">
              <Package aria-hidden="true" />
              <div>
                <strong>Pickup</strong>
                <span>Collect from your location</span>
              </div>
            </div>
            <ChevronRight
              className="journey-chevron"
              size={19}
              aria-hidden="true"
            />
            <div className="journey-stop">
              <Truck aria-hidden="true" />
              <div>
                <strong>Line Haul</strong>
                <span>Coordinated road transport</span>
              </div>
            </div>
            <ChevronRight
              className="journey-chevron"
              size={19}
              aria-hidden="true"
            />
            <div className="journey-stop">
              <MapPin aria-hidden="true" />
              <div>
                <strong>Delivery</strong>
                <span>To your destination</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="motion-marquee" aria-hidden="true">
        <div>
          FULL TRUCK LOAD <span>↗</span> DOOR TO DOOR <span>↗</span> BUILT FOR
          BUSINESS <span>↗</span> ALWAYS MOVING <span>↗</span> FULL TRUCK LOAD{" "}
          <span>↗</span> DOOR TO DOOR <span>↗</span> BUILT FOR BUSINESS{" "}
          <span>↗</span>
        </div>
      </div>
      <section
        id="estimate-fare"
        className={fareStyles.homeSection}
        aria-labelledby="home-fare-title"
      >
        <div className="container">
          <div className={fareStyles.homeHeading}>
            <div>
              <span className={fareStyles.eyebrow}>
                <Calculator size={16} aria-hidden="true" /> Estimate Fare
              </span>
              <h2 id="home-fare-title">
                Know your fare.
                <br />
                <em>Plan your next move.</em>
              </h2>
            </div>
            <p>
              A clear transport estimate, before you book. Choose your vehicle,
              add the distance and see every charge.
            </p>
          </div>
          <FareCalculator headingLevel={3} />
        </div>
      </section>
      <ShipmentEntry
        key={initial + (user?.id ?? "guest")}
        initial={initial}
        signedIn={!!user}
        customerName={user?.role === "CUSTOMER" ? user.name : undefined}
      />
      <HomeServices />
      <PartnerNetwork />
      <ShipmentSteps />
      <CapacityIndustries />
      {testimonials.length > 0 && (
        <section className="section">
          <div className="container">
            <h2>From our customers</h2>
            <div className="grid three">
              {testimonials.map((t) => (
                <blockquote className="card" key={t.id}>
                  <p>“{t.quote}”</p>
                  <strong>{t.name}</strong>
                  <p>{t.company}</p>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}
      <FAQContact faqs={faqs} />
      <QuotationBanner />
    </>
  );
}
