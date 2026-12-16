import { publicRead } from "@/lib/public-content";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  MapPin,
  Milestone,
  Phone,
  Route,
  Warehouse,
} from "lucide-react";
import { db } from "@/lib/db";
import {
  MarketingHero,
  MarketingTitle,
  MarketingLink,
  MarketingChecklist,
} from "@/components/marketing-page";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Our Network | Saran Speed Ways",
  description:
    "Discuss route coverage, pickup and delivery locations, and branch coordination with Saran Speed Ways.",
  alternates: { canonical: "/network" },
};
const coverage = [
  {
    Icon: Building2,
    title: "Local movement",
    label: "Within your service area",
    text: "City pickups, local deliveries and distribution requirements are reviewed around the locations you provide.",
  },
  {
    Icon: Route,
    title: "Regional connections",
    label: "Between business locations",
    text: "Share your origin and destination so the team can review route options and the capacity needed.",
  },
  {
    Icon: Milestone,
    title: "Interstate coordination",
    label: "Across state borders",
    text: "Interstate requirements are assessed with the route, shipment details and applicable movement arrangements.",
  },
];
export default async function NetworkPage() {
  const [cms, branches] = await Promise.all([
    publicRead(
      "network:websiteContent",
      () =>
        db.websiteContent.findFirst({
          where: { slug: "network", status: "PUBLISHED" },
        }),
      null,
    ),
    publicRead(
      "network:branch",
      () =>
        db.branch.findMany({
          where: { status: "ACTIVE" },
          select: {
            id: true,
            name: true,
            address: true,
            city: true,
            state: true,
            pin: true,
            phone: true,
          },
          orderBy: [{ state: "asc" }, { city: "asc" }, { name: "asc" }],
        }),
      [],
    ),
  ]);
  return (
    <div className="marketing-page" data-page="network">
      <MarketingHero
        eyebrow="Connected locations. Coordinated routes."
        breadcrumb="Network"
        title={
          <>
            Your locations.
            <br />
            <em>Our next route.</em>
          </>
        }
        description="Our network connects branch, route and operational coordination. Share your pickup and delivery locations to confirm coverage for your shipment."
        image="/media/tracking/saran-truck.png"
        imageLabel="Coverage confirmed for each enquiry"
      >
        <MarketingLink href="#route-coverage">
          Explore our network
        </MarketingLink>
        <MarketingLink href="/contact#enquiry" secondary>
          Enquire about your route
        </MarketingLink>
      </MarketingHero>
      {cms && (
        <section className="marketing-section marketing-white">
          <article className="container">
            <MarketingTitle eyebrow="Our network" title={cms.title} />
            <div className="prose">{cms.body}</div>
          </article>
        </section>
      )}
      <section
        className="marketing-section marketing-white"
        id="route-coverage"
      >
        <div className="container">
          <MarketingTitle
            eyebrow="Route coverage"
            title={
              <>
                From nearby destinations
                <br />
                to <em>longer journeys.</em>
              </>
            }
            description="Service availability is checked against your specific origin and destination. The team confirms coverage and movement arrangements when preparing your quotation."
          />
          <div className="network-coverage-grid">
            {coverage.map(({ Icon, title, label, text }) => (
              <article key={title}>
                <span className="marketing-icon">
                  <Icon size={29} aria-hidden="true" />
                </span>
                <span className="network-coverage-label">{label}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="marketing-section">
        <div className="container network-enquiry-grid">
          <div>
            <MarketingTitle
              eyebrow="Confirm your route"
              title={
                <>
                  Two locations.
                  <br />
                  <em>A clearer plan.</em>
                </>
              }
              description="Give the team the details at both ends of the journey. They will review serviceability, capacity and the proposed schedule together."
            />
            <MarketingChecklist
              items={[
                "Pickup address, city, state and PIN code",
                "Delivery address, city, state and PIN code",
                "Goods, load size and preferred pickup date",
                "Site access and receiving arrangements",
              ]}
            />
            <MarketingLink href="/contact#enquiry">
              Ask about serviceability
            </MarketingLink>
          </div>
          <aside className="network-route-card">
            <div className="network-route-top">
              <span>
                <Route size={19} />
                Route enquiry
              </span>
              <span>For review</span>
            </div>
            <div className="network-route-point">
              <span>
                <MapPin size={24} />
              </span>
              <div>
                <small>ORIGIN</small>
                <h3>Your pickup location</h3>
                <p>Address & pickup PIN code</p>
              </div>
            </div>
            <div className="network-route-connector" aria-hidden="true">
              <span />
              <Warehouse size={23} />
              <span />
            </div>
            <div className="network-route-point destination">
              <span>
                <MapPin size={24} />
              </span>
              <div>
                <small>DESTINATION</small>
                <h3>Your delivery location</h3>
                <p>Address & delivery PIN code</p>
              </div>
            </div>
            <p className="network-route-footnote">
              The operations team confirms the route and service availability
              with your quotation.
            </p>
          </aside>
        </div>
      </section>
      <section
        className="marketing-section marketing-white"
        id="network-branches"
      >
        <div className="container">
          <MarketingTitle
            eyebrow="Branch coordination"
            title={
              <>
                Local contacts.
                <br />
                <em>Connected operations.</em>
              </>
            }
            description="Branch details help you connect with the right location. For a new shipment, confirm your pickup and delivery requirements with the team."
          />
          {branches.length > 0 ? (
            <div className="network-branch-grid">
              {branches.map((branch) => (
                <article className="network-branch-card" key={branch.id}>
                  <span className="marketing-icon">
                    <Building2 size={25} />
                  </span>
                  <span className="network-branch-location">
                    {branch.city} · {branch.state}
                  </span>
                  <h3>{branch.name}</h3>
                  <address>
                    {branch.address}
                    <br />
                    {branch.city}, {branch.state} {branch.pin}
                  </address>
                  {branch.phone && (
                    <a href={`tel:${branch.phone.replace(/[^+\d]/g, "")}`}>
                      <Phone size={16} aria-hidden="true" />
                      {branch.phone}
                      <ArrowRight size={15} aria-hidden="true" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="network-branch-enquiry">
              <span className="marketing-icon">
                <Building2 size={28} />
              </span>
              <div>
                <h3>Need a contact for your location?</h3>
                <p>
                  Send your pickup and delivery PIN codes. Our team can help
                  with branch coordination and route availability.
                </p>
              </div>
              <Link href="/contact#enquiry">
                Contact our team <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
