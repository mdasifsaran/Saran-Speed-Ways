import { publicRead } from "@/lib/public-content";
import {
  Eye,
  Handshake,
  Headphones,
  ShieldCheck,
  Target,
  Route,
} from "lucide-react";
import { db } from "@/lib/db";
import {
  MarketingHero,
  MarketingTitle,
  MarketingLink,
} from "@/components/marketing-page";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "About Saran Speed Ways | Transportation & Logistics",
  description:
    "Learn how Saran Speed Ways connects freight planning, transport coordination and customer support from enquiry to delivery.",
  alternates: { canonical: "/about" },
};
const values = [
  {
    Icon: ShieldCheck,
    title: "Care for every consignment",
    text: "The right plan starts with the goods. We record packaging, dimensions, weight and handling requirements so the operations team can review the right vehicle and movement arrangements.",
  },
  {
    Icon: Eye,
    title: "Clarity at every step",
    text: "We bring quotation, booking details and shipment events into a connected process. Customers can follow recorded updates and refer to their documents through a secure account.",
  },
  {
    Icon: Handshake,
    title: "Responsibility in our work",
    text: "A useful commitment is one that is understood. Service scope, capacity, charges and the proposed schedule are reviewed before confirmation, with changes communicated through the team.",
  },
  {
    Icon: Headphones,
    title: "People you can reach",
    text: "Behind each movement is a conversation. From the first enquiry to a delivery follow-up, our team helps connect your requirements with the next practical step.",
  },
];
export default async function AboutPage() {
  const cms = await publicRead(
    "about:websiteContent",
    () =>
      db.websiteContent.findFirst({
        where: { slug: "about", status: "PUBLISHED" },
      }),
    null,
  );
  return (
    <div className="marketing-page" data-page="about">
      <MarketingHero
        eyebrow="A partner you can count on"
        breadcrumb="About Us"
        title={
          <>
            Moving your cargo.
            <br />
            Earning your <em>confidence.</em>
          </>
        }
        description="We bring transportation, freight coordination and logistics support together—so your business can keep moving with a clear plan."
        image="/media/capacity/fleet.png"
        imageLabel="People. Planning. Every journey."
      >
        <MarketingLink href="/services">Explore our services</MarketingLink>
        <MarketingLink href="/contact#enquiry" secondary>
          Talk to our team
        </MarketingLink>
      </MarketingHero>
      <section className="marketing-section marketing-white">
        <div className="container about-story-grid">
          <div>
            <MarketingTitle
              eyebrow="Who we are"
              title={
                <>
                  More than a movement.
                  <br />A business <em>partnership.</em>
                </>
              }
            />
            <p className="marketing-lead">
              Saran Speed Ways helps businesses plan and coordinate the movement
              of their goods, from a single parcel to a dedicated truckload.
            </p>
            <p>
              Every shipment comes with its own priorities: the size of the
              load, the pickup location, the receiver’s requirements and the
              delivery schedule. We start by understanding those details and
              bring them into one transport plan.
            </p>
            <p>
              Our service offering connects road freight, local distribution,
              parcel movement and warehousing coordination. Whether you are
              arranging a one-off delivery or discussing recurring capacity, the
              aim is the same: make the next step clear and keep the right
              information with your shipment.
            </p>
            <p>
              We see logistics as a working relationship between your business,
              the operations team and the people receiving your goods. Clear
              responsibilities, practical planning and consistent communication
              shape how we approach that relationship.
            </p>
          </div>
          <aside className="about-purpose-card">
            <span className="marketing-icon">
              <Target size={28} />
            </span>
            <h3>Our mission</h3>
            <p>
              Make business transportation easier to plan, coordinate and
              follow, with clear communication from the first enquiry to
              delivery.
            </p>
            <div className="about-purpose-divider" />
            <span className="marketing-icon">
              <Route size={28} />
            </span>
            <h3>Our vision</h3>
            <p>
              Build lasting customer relationships through accountable
              logistics, practical solutions and a consistent focus on the needs
              of each business.
            </p>
          </aside>
        </div>
        {cms && (
          <article className="container about-company-note">
            <h2>{cms.title}</h2>
            <div className="prose">{cms.body}</div>
          </article>
        )}
      </section>
      <section className="marketing-section">
        <div className="container">
          <MarketingTitle
            eyebrow="What guides us"
            title={
              <>
                Good logistics starts with <em>good principles.</em>
              </>
            }
            description="Four commitments that shape how we plan, communicate and work with your team."
          />
          <div className="about-values-grid">
            {values.map(({ Icon, title, text }, index) => (
              <article className="about-value-card" key={title}>
                <div className="about-value-top">
                  <span className="marketing-icon">
                    <Icon size={25} aria-hidden="true" />
                  </span>
                  <span>0{index + 1}</span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
