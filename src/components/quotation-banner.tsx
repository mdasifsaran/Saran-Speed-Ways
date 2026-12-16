import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Truck } from "lucide-react";

export function QuotationBanner() {
  return (
    <section
      className="quotation-banner"
      id="start-your-shipment"
      aria-labelledby="quotation-banner-title"
    >
      <div className="quotation-banner-inner">
        <div className="quotation-banner-copy">
          <span className="quotation-banner-eyebrow">
            <i aria-hidden="true" /> Start your shipment today
          </span>
          <h2 id="quotation-banner-title">
            Let’s move your business{" "}
            <span>
              forward.
              <svg
                viewBox="0 0 240 18"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M2 15Q112-7 237 11" />
              </svg>
            </span>
          </h2>
          <p>
            Get a quote and find the right transport solution for your next
            shipment.
          </p>
        </div>
        <div className="quotation-banner-truck" aria-hidden="true">
          <Image
            src="/media/capacity/fleet.png"
            alt=""
            width={1536}
            height={1024}
            sizes="(max-width: 700px) 440px, 520px"
          />
        </div>
        <Link href="/quote" className="quotation-banner-action">
          <span className="quotation-banner-button-icon">
            <Truck size={26} strokeWidth={1.7} aria-hidden="true" />
          </span>
          Request a Quotation <ArrowRight size={22} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
