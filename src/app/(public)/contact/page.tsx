import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ChevronDown,
  ClipboardList,
  Headphones,
  Mail,
  MapPin,
  MessagesSquare,
  Phone,
} from "lucide-react";
import { ContactEnquiryForm } from "@/components/contact-enquiry-form";
import {
  MarketingHero,
  MarketingTitle,
  MarketingLink,
  MarketingChecklist,
} from "@/components/marketing-page";
export const metadata = {
  title: "Contact Saran Speed Ways | Enquiries & Support",
  description:
    "Discuss a transport quotation, booking, shipment or logistics requirement with Saran Speed Ways.",
  alternates: { canonical: "/contact" },
};
const questions = [
  [
    "What should I include in a quotation enquiry?",
    "Share your pickup and delivery PIN codes, a description of the goods, approximate weight and dimensions, and preferred dates. Mention any loading or handling requirements so the team can review suitable options.",
  ],
  [
    "How do I ask about an existing shipment?",
    "Sign in to your customer account for recorded shipment updates and support. If you use this form, choose Existing shipment and include your booking or LR number in the message.",
  ],
  [
    "Can I discuss recurring transport or a partnership?",
    "Yes. Tell us about the locations, expected frequency and type of goods or vehicle capacity involved. Choose Partnerships for fleet, carrier or business collaboration enquiries.",
  ],
  [
    "Does submitting this form confirm a booking?",
    "No. An enquiry starts the conversation. The operations team reviews your requirements, and service arrangements, availability and charges are confirmed separately before booking.",
  ],
];
export default function ContactPage() {
  return (
    <div className="marketing-page" data-page="contact">
      <MarketingHero
        eyebrow="Good journeys start with a conversation"
        breadcrumb="Contact Us"
        title={
          <>
            Tell us what’s next.
            <br />
            <em>Let’s get moving.</em>
          </>
        }
        description="A shipment to plan, a question to answer or a partnership to explore—tell our team how we can help."
        image="/media/tracking/saran-truck.png"
        imageLabel="Your requirements. Our next conversation."
      >
        <MarketingLink href="#enquiry">Send an enquiry</MarketingLink>
        <MarketingLink href="/customer/support" secondary>
          Customer support
        </MarketingLink>
      </MarketingHero>
      <section className="marketing-section marketing-white contact-main-section">
        <div className="container contact-main-grid">
          <div className="contact-conversation">
            <MarketingTitle
              eyebrow="Let’s talk logistics"
              title={
                <>
                  The right people.
                  <br />
                  <em>The next step.</em>
                </>
              }
              description="Share the details and give our operations team a clear starting point. We can help you explore service options and the information needed for a transport plan."
            />
            <div className="contact-channel-list">
              <a href="tel:+918481808178">
                <span className="marketing-icon">
                  <Phone size={23} aria-hidden="true" />
                </span>
                <span>
                  <strong>Call our team</strong>
                  <small>+91 84818 08178</small>
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a href="mailto:contact@saranspeedways.in">
                <span className="marketing-icon">
                  <Mail size={23} />
                </span>
                <span>
                  <strong>Email our team</strong>
                  <small>contact@saranspeedways.in</small>
                </span>
                <ArrowRight size={18} />
              </a>
              <Link href="/customer/support">
                <span className="marketing-icon">
                  <Headphones size={23} />
                </span>
                <span>
                  <strong>Already a customer?</strong>
                  <small>Sign in for shipment support</small>
                </span>
                <ArrowRight size={18} />
              </Link>
              <Link href="/network">
                <span className="marketing-icon">
                  <MapPin size={23} />
                </span>
                <span>
                  <strong>Planning a route?</strong>
                  <small>Explore our transport network</small>
                </span>
                <ArrowRight size={18} />
              </Link>
            </div>
            <div className="contact-preparation">
              <span className="marketing-icon">
                <ClipboardList size={23} />
              </span>
              <h3>A few details go a long way.</h3>
              <MarketingChecklist
                items={[
                  "Pickup and delivery locations",
                  "Goods, dimensions and approximate weight",
                  "Preferred dates and handling needs",
                ]}
              />
            </div>
          </div>
          <div className="contact-form-card enquiry-form" id="enquiry">
            <span className="marketing-eyebrow">
              We’re ready to listen
              <i />
            </span>
            <h2 className="enquiry-title">Send an enquiry</h2>
            <p>
              Tell us a little about your requirement. Fields marked * are
              required.
            </p>
            <ContactEnquiryForm />
          </div>
        </div>
      </section>
      <section className="marketing-section contact-next-section">
        <div className="container">
          <MarketingTitle
            eyebrow="After you get in touch"
            title={
              <>
                A clear path <em>from here.</em>
              </>
            }
          />
          <ol className="contact-next-grid">
            {[
              {
                title: "We receive your enquiry",
                text: "Your details are recorded for the team to review.",
                Icon: MessagesSquare,
              },
              {
                title: "We understand the requirement",
                text: "The team may ask for shipment, route or handling details.",
                Icon: ClipboardList,
              },
              {
                title: "We discuss the next step",
                text: "Review a proposed service, quotation or follow-up with the team.",
                Icon: ArrowRight,
              },
            ].map(({ title, text, Icon }, index) => (
              <li key={title}>
                <span className="marketing-icon">
                  <Icon size={25} />
                </span>
                <span className="contact-next-number">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="marketing-section marketing-white">
        <div className="container contact-faq-grid">
          <div>
            <MarketingTitle
              eyebrow="Before you send"
              title={
                <>
                  A little more <em>clarity.</em>
                </>
              }
              description="Quick answers to help you choose the right next step."
            />
            <div className="contact-faq-art">
              <Image
                src="/media/services/warehouse.png"
                alt=""
                fill
                sizes="(max-width: 850px) 100vw, 500px"
              />
            </div>
          </div>
          <div className="marketing-faq-list">
            {questions.map(([q, a], i) => (
              <details key={q} name="contact-questions" open={i === 0}>
                <summary>
                  {q}
                  <ChevronDown size={19} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
