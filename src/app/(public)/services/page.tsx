import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Package,
  Route,
  Warehouse,
} from "lucide-react";
import { services } from "@/lib/content";
import { serviceGroups } from "@/lib/service-details";
import {
  MarketingHero,
  MarketingTitle,
  MarketingLink,
  ServiceCard,
} from "@/components/marketing-page";
export const metadata = {
  title: "Transport & Logistics Services | Saran Speed Ways",
  description:
    "Explore full and part truck loads, parcel delivery, local and interstate transport, warehousing and business logistics.",
  alternates: { canonical: "/services" },
};
export default function ServicesPage() {
  return (
    <div className="marketing-page" data-page="services">
      <MarketingHero
        eyebrow="Flexible services. Connected journeys."
        breadcrumb="Services"
        title={
          <>
            Every load.
            <br />
            The right <em>solution.</em>
          </>
        }
        description="From a single parcel to a dedicated truck, find transport and logistics support built around your goods, your route and your business."
        image="/media/capacity/industries.png"
        imageLabel="Freight · Storage · Distribution"
      >
        <MarketingLink href="#service-catalogue">
          Find your service
        </MarketingLink>
        <MarketingLink href="/contact#enquiry" secondary>
          Help me choose
        </MarketingLink>
      </MarketingHero>
      <div className="container service-category-strip">
        {[
          {
            Icon: Route,
            title: "Road freight",
            text: "Shared & dedicated capacity",
            href: "#road-freight",
          },
          {
            Icon: Package,
            title: "Pickup & delivery",
            text: "From first mile to last",
            href: "#pickup-delivery",
          },
          {
            Icon: Warehouse,
            title: "Business logistics",
            text: "Storage & connected operations",
            href: "#business-logistics",
          },
        ].map(({ Icon, title, text, href }) => (
          <Link href={href} key={title}>
            <span className="marketing-icon">
              <Icon size={25} />
            </span>
            <span>
              <strong>{title}</strong>
              <small>{text}</small>
            </span>
            <ArrowDown size={17} aria-hidden="true" />
          </Link>
        ))}
      </div>
      <section
        className="marketing-section marketing-white"
        id="service-catalogue"
      >
        <div className="container">
          <MarketingTitle
            eyebrow="Explore our capabilities"
            title={
              <>
                A service for every <em>next step.</em>
              </>
            }
            description="Choose a service to see how it works, where it fits and the details to prepare for your enquiry."
          />
          {serviceGroups.map((group, groupIndex) => (
            <section
              className="service-catalogue-group"
              id={group.id}
              key={group.id}
              aria-labelledby={`${group.id}-title`}
            >
              <div className="service-group-heading">
                <span>0{groupIndex + 1}</span>
                <div>
                  <h3 id={`${group.id}-title`}>{group.title}</h3>
                  <p>{group.description}</p>
                </div>
              </div>
              <div className="service-catalogue-grid">
                {group.slugs.map((slug, index) => {
                  const service = services.find((s) => s[0] === slug)!;
                  return (
                    <ServiceCard service={service} index={index} key={slug} />
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </section>
      <section className="marketing-section">
        <div className="container service-choice-panel">
          <div>
            <MarketingTitle
              eyebrow="Not sure where to start?"
              title={
                <>
                  Tell us about the load.
                  <br />
                  <em>We’ll help with the fit.</em>
                </>
              }
              description="You do not need to know the vehicle type before you enquire. Share your requirements and the team will review suitable options."
            />
            <MarketingLink href="/contact#enquiry">
              Discuss your shipment
            </MarketingLink>
          </div>
          <ol>
            {[
              "What are you moving? Describe the goods, packaging, weight and dimensions.",
              "Where does it need to go? Include pickup and delivery PIN codes.",
              "When is it ready? Share preferred dates and any handling requirements.",
            ].map((text, index) => (
              <li key={text}>
                <span>0{index + 1}</span>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <div className="container service-availability-note">
        <CheckCircle2 size={21} />
        <p>
          Route coverage, vehicle availability, handling and delivery schedules
          are reviewed for each enquiry and confirmed with your quotation.
        </p>
        <Link href="/network">
          Our network <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
