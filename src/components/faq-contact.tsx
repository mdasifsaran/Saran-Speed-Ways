import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  FileText,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { NewsletterSignup } from "./newsletter-signup";

type FAQ = { id: string; question: string; answer: string };
const fallbackFAQs: FAQ[] = [
  {
    id: "booking",
    question: "How do I book transportation?",
    answer:
      "Use the enquiry form to share your pickup, delivery and goods details. Our operations team will prepare and confirm your booking.",
  },
  {
    id: "tracking",
    question: "How can I track my shipment?",
    answer:
      "Sign in to your customer account and use the LR number issued after booking confirmation to see your shipment’s latest recorded updates.",
  },
  {
    id: "quote",
    question: "Can I request a quotation first?",
    answer:
      "Yes. Share your origin, destination, goods and weight through our enquiry form. Our team will prepare your quotation.",
  },
];

export function FAQContact({ faqs }: { faqs: FAQ[] }) {
  const items = faqs.length ? faqs : fallbackFAQs;
  return (
    <section
      className="faq-contact-section"
      id="questions-contact"
      aria-labelledby="faq-contact-title"
    >
      <div className="container faq-contact-layout">
        <div className="faq-contact-questions">
          <span className="faq-contact-eyebrow">
            Good questions. Clear answers. <i aria-hidden="true" />
          </span>
          <h2 id="faq-contact-title">
            Before we get{" "}
            <span>
              moving.
              <svg
                viewBox="0 0 230 20"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0 13Q70 0 160 11l37 2 15-7 18 7-24 7Q80 0 0 16Z" />
              </svg>
            </span>
          </h2>
          <p className="faq-contact-intro">
            Find quick answers to common questions about our transportation and
            logistics services.
          </p>
          <div className="faq-contact-accordion">
            {items.map((item, index) => {
              const Icon = /track/i.test(item.question)
                ? MapPin
                : /quot/i.test(item.question)
                  ? FileText
                  : /book/i.test(item.question)
                    ? CalendarDays
                    : HelpCircle;
              return (
                <details key={item.id} name="homepage-faq" open={index === 0}>
                  <summary>
                    <span className="faq-question-icon">
                      <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span>{item.question}</span>
                    <ChevronDown
                      className="faq-question-chevron"
                      size={19}
                      aria-hidden="true"
                    />
                  </summary>
                  <p>{item.answer}</p>
                </details>
              );
            })}
          </div>
          <div className="faq-contact-truck" aria-hidden="true">
            <Image
              src="/media/faq/truck-road.png"
              alt=""
              fill
              sizes="(max-width: 800px) 100vw, 850px"
            />
          </div>
        </div>
        <div className="faq-contact-panel">
          <div className="faq-contact-warehouse" aria-hidden="true">
            <Image
              src="/media/services/warehouse.png"
              alt=""
              fill
              sizes="(max-width: 800px) 100vw, 650px"
            />
          </div>
          <span className="faq-contact-eyebrow">
            <i aria-hidden="true" /> Let’s talk logistics
          </span>
          <h2>Ready when you are.</h2>
          <p className="faq-contact-description">
            Have a shipment in mind? Tell our team what you need. We’ll get back
            to you with a transport plan.
          </p>
          <Link href="/contact#enquiry" className="faq-contact-action">
            <Phone size={18} aria-hidden="true" />
            Contact our team <ArrowRight size={20} />
          </Link>
          <div className="faq-newsletter-heading">
            <span>
              <Mail size={25} aria-hidden="true" />
            </span>
            <div>
              <h3>Stay connected</h3>
              <p>
                Subscribe for company updates, service alerts and logistics
                news.
              </p>
            </div>
          </div>
          <NewsletterSignup />
        </div>
      </div>
      <svg
        className="faq-contact-bottom-wave"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 19C210 110 434 89 690 34S1010 20 1170 38C920 2 795 22 640 62S185 126 0 40Z"
          fill="#ff8a08"
        />
        <path
          d="M0 31C224 124 436 90 690 43S1040 20 1440 43V80H0Z"
          fill="#f5faff"
        />
      </svg>
    </section>
  );
}
