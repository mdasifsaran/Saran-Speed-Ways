import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { services } from "@/lib/content";

const companyLinks = [
  ["about", "About us"],
  ["fleet", "Fleet"],
  ["network", "Network"],
  ["branches", "Branches"],
  ["industries", "Industries"],
  ["careers", "Careers"],
  ["partners", "Partners"],
  ["blog", "Blog"],
];
const helpLinks = [
  ["/tracking", "Track shipment"],
  ["/booking", "Book transportation"],
  ["/contact#enquiry", "Enquiry / Get a quote"],
  ["/customer/support", "Customer support"],
  ["/faq", "Frequently asked questions"],
  ["/login", "Login"],
  ["/admin", "Admin portal"],
  ["/employee", "Employee portal"],
];

export function Footer() {
  return (
    <footer className="site-footer" id="site-footer">
      <div className="site-footer-backdrop" aria-hidden="true">
        <Image
          src="/media/footer/truck-highway.png"
          alt=""
          fill
          sizes="100vw"
        />
      </div>
      <div className="container">
        <div className="site-footer-columns">
          <div className="site-footer-brand">
            <Link
              href="/"
              className="site-footer-logo"
              aria-label="Saran Speed Ways home"
            >
              <svg viewBox="0 0 95 57" fill="none" aria-hidden="true">
                <path
                  d="M30 6h35v34H25M65 17h13l12 13v10H65M71 21h5l8 9H71Z"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M26 40h64v6h-8M60 46H40"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <circle cx="33" cy="45" r="6" fill="currentColor" />
                <circle cx="76" cy="45" r="6" fill="currentColor" />
                <circle cx="33" cy="45" r="2.5" fill="#063b49" />
                <circle cx="76" cy="45" r="2.5" fill="#063b49" />
                <path
                  d="M8 15 49 9 43 16H8ZM0 27l45-7-7 8H0ZM9 38l29-6-6 7H9Z"
                  fill="#ff8616"
                />
              </svg>
              <span>
                SARAN<small>SPEED WAYS</small>
                <svg
                  className="site-footer-swoosh"
                  viewBox="0 0 170 17"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M0 10Q87-9 170 8l-4 7Q78 2 15 17Z" fill="#ff8616" />
                </svg>
              </span>
            </Link>
            <p>
              Dependable transportation.
              <br />
              Every load. Every journey.
            </p>
            <div className="site-footer-contacts">
              <a
                className="site-footer-contact site-footer-email"
                href="mailto:contact@saranspeedways.in"
              >
                <Mail size={21} aria-hidden="true" />
                <span>contact@saranspeedways.in</span>
              </a>
              <a
                className="site-footer-contact site-footer-phone"
                href="tel:+918481808178"
                aria-label="Call Saran Speed Ways at +91 84818 08178"
              >
                <Phone size={21} aria-hidden="true" />
                <span>+91 84818 08178</span>
              </a>
            </div>
          </div>
          <nav
            className="site-footer-column"
            aria-labelledby="footer-services-title"
          >
            <h2 id="footer-services-title">Our Services</h2>
            <ul>
              {services.slice(0, 4).map(([slug, title]) => (
                <li key={slug}>
                  <Link href={`/services/${slug}`}>{title}</Link>
                </li>
              ))}
            </ul>
            <Link className="site-footer-all" href="/services">
              Explore all services <ArrowRight size={19} />
            </Link>
          </nav>
          <nav
            className="site-footer-column"
            aria-labelledby="footer-company-title"
          >
            <h2 id="footer-company-title">Company</h2>
            <ul>
              {companyLinks.map(([slug, title]) => (
                <li key={slug}>
                  <Link href={`/${slug}`}>{title}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav
            className="site-footer-column"
            aria-labelledby="footer-help-title"
          >
            <h2 id="footer-help-title">Here to Help</h2>
            <ul>
              {helpLinks.map(([path, title]) => (
                <li key={path}>
                  <Link href={path}>{title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="site-footer-bottom">
          <p>
            © {new Date().getFullYear()} Saran Speed Ways. All rights reserved.
          </p>
          <nav aria-label="Policies">
            <ul>
              {["privacy", "terms", "cancellation", "refund", "shipping"].map(
                (slug) => (
                  <li key={slug}>
                    <Link href={`/${slug}`}>
                      {slug.charAt(0).toUpperCase() + slug.slice(1)}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
