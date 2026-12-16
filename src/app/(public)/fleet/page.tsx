import { publicRead } from "@/lib/public-content";
import {
  CalendarClock,
  Gauge,
  MapPin,
  Ruler,
  Truck,
  Weight,
} from "lucide-react";
import { db } from "@/lib/db";
import {
  MarketingHero,
  MarketingTitle,
  MarketingLink,
} from "@/components/marketing-page";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Our Fleet | Saran Speed Ways",
  description:
    "Explore light, medium, heavy and dedicated vehicle capacity. Share your load, dimensions and route to confirm a suitable vehicle.",
  alternates: { canonical: "/fleet" },
};
const categories = [
  {
    title: "Light commercial vehicles",
    tag: "Compact loads",
    size: "light",
    description:
      "For smaller consignments and local movement where access and load size guide the choice of vehicle.",
    points: ["Smaller packaged goods", "City pickup and distribution"],
  },
  {
    title: "Medium trucks",
    tag: "Flexible capacity",
    size: "medium",
    description:
      "A capacity option to discuss for business consignments that need more space than a light commercial vehicle.",
    points: ["Commercial stock movement", "Regional distribution requirements"],
  },
  {
    title: "Heavy trucks",
    tag: "Larger loads",
    size: "heavy",
    description:
      "For larger loads, with vehicle suitability reviewed against total weight, dimensions and the planned route.",
    points: [
      "High-volume consignments",
      "Larger business freight requirements",
    ],
  },
  {
    title: "Dedicated capacity",
    tag: "Planned around you",
    size: "dedicated",
    description:
      "Discuss a vehicle arrangement for a specific consignment or recurring transport requirement.",
    points: [
      "Shipment-specific vehicle needs",
      "Recurring routes and schedules",
    ],
  },
];
function VehicleIllustration({ size }: { size: string }) {
  const long = size === "heavy" || size === "dedicated";
  const start = size === "light" ? 63 : 30;
  const top = size === "light" ? 40 : 25;
  return (
    <svg viewBox="0 0 260 120" fill="none" aria-hidden="true">
      <path d="M13 103h231" stroke="#c0d8f1" strokeWidth="2" />
      <path
        d={`M${start} ${top}h${180 - start}v64H${start}z`}
        fill="#f8fcff"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M180 49h29l25 28v20h-54V49Z"
        fill="#dcecff"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M190 57h15l16 19h-31V57Z"
        fill="#fff"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d={`M${start} 81h117`} stroke="#ff7b00" strokeWidth="4" />
      <path d="M184 97h50M47 97h130" stroke="currentColor" strokeWidth="3" />
      <circle
        cx={long ? 67 : 83}
        cy="97"
        r="12"
        fill="#fff"
        stroke="currentColor"
        strokeWidth="4"
      />
      {long && (
        <circle
          cx="99"
          cy="97"
          r="12"
          fill="#fff"
          stroke="currentColor"
          strokeWidth="4"
        />
      )}
      <circle
        cx="210"
        cy="97"
        r="12"
        fill="#fff"
        stroke="currentColor"
        strokeWidth="4"
      />
      <circle cx={long ? 67 : 83} cy="97" r="4" fill="#a5c5e9" />
      {long && <circle cx="99" cy="97" r="4" fill="#a5c5e9" />}
      <circle cx="210" cy="97" r="4" fill="#a5c5e9" />
      {size === "dedicated" && (
        <path
          d="m110 47 8 8 15-17"
          stroke="#ff7b00"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
export default async function FleetPage() {
  const cms = await publicRead(
    "fleet:websiteContent",
    () =>
      db.websiteContent.findFirst({
        where: { slug: "fleet", status: "PUBLISHED" },
      }),
    null,
  );
  return (
    <div className="marketing-page" data-page="fleet">
      <MarketingHero
        eyebrow="Vehicle capacity, thoughtfully matched"
        breadcrumb="Our Fleet"
        title={
          <>
            The right vehicle.
            <br />
            <em>For your load.</em>
          </>
        }
        description="Choose capacity around your goods, dimensions and route. Our operations team reviews vehicle suitability and availability before dispatch."
        image="/media/capacity/fleet.png"
        imageLabel="Load · Dimensions · Route"
      >
        <MarketingLink href="#vehicle-options">
          Explore vehicle options
        </MarketingLink>
        <MarketingLink href="/contact#enquiry" secondary>
          Discuss your load
        </MarketingLink>
      </MarketingHero>
      {cms && (
        <section className="marketing-section marketing-white">
          <article className="container">
            <MarketingTitle eyebrow="Our fleet" title={cms.title} />
            <div className="prose">{cms.body}</div>
          </article>
        </section>
      )}
      <section
        className="marketing-section marketing-white"
        id="vehicle-options"
      >
        <div className="container">
          <MarketingTitle
            eyebrow="Our vehicle options"
            title={
              <>
                Different loads.
                <br />
                <em>Different capacity needs.</em>
              </>
            }
            description="These categories provide a starting point for your enquiry. The vehicle type and usable capacity are confirmed for each booking."
          />
          <div className="fleet-options-grid">
            {categories.map(
              ({ title, tag, size, description, points }, index) => (
                <article
                  className={`fleet-option fleet-option-${size}`}
                  key={title}
                >
                  <div className="fleet-option-label">
                    <span>{tag}</span>
                    <span>0{index + 1}</span>
                  </div>
                  <div className="fleet-option-illustration">
                    <VehicleIllustration size={size} />
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <ul>
                    {points.map((point) => (
                      <li key={point}>
                        <span aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              ),
            )}
          </div>
        </div>
      </section>
      <section className="marketing-section fleet-fit-section">
        <div className="container">
          <MarketingTitle
            eyebrow="How we review the fit"
            title={
              <>
                Capacity is more than <em>a number.</em>
              </>
            }
            description="A suitable vehicle depends on the full shipment requirement. These are the details that help the team review your options."
          />
          <div className="fleet-fit-grid">
            {[
              {
                Icon: Weight,
                title: "Load & packaging",
                text: "Goods description, total weight, package count and whether packages can be stacked.",
              },
              {
                Icon: Ruler,
                title: "Space & dimensions",
                text: "Length, width and height of the cargo, together with any loading or unloading needs.",
              },
              {
                Icon: MapPin,
                title: "Route & access",
                text: "Pickup and delivery locations, approach roads and any site access restrictions.",
              },
              {
                Icon: CalendarClock,
                title: "Timing & frequency",
                text: "Cargo-ready dates, receiving windows and whether the movement will be repeated.",
              },
            ].map(({ Icon, title, text }) => (
              <article key={title}>
                <span className="marketing-icon">
                  <Icon size={25} aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="marketing-section marketing-white">
        <div className="container fleet-capacity-note">
          <div className="fleet-capacity-symbol">
            <Truck size={33} />
            <Gauge size={23} />
          </div>
          <div>
            <h2>Let’s match the vehicle to your requirement.</h2>
            <p>
              Share your load details before selecting capacity. Availability,
              vehicle type and handling arrangements are reviewed by the
              operations team for each booking.
            </p>
          </div>
          <MarketingLink href="/quote">Request capacity</MarketingLink>
        </div>
      </section>
    </div>
  );
}
