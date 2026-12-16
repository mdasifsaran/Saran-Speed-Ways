import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CapacityIndustries() {
  return (
    <section
      className="capacity-industries"
      id="fleet-industries"
      aria-label="Fleet and industries"
    >
      <div className="container capacity-industries-grid">
        <article className="capacity-card" aria-labelledby="capacity-title">
          <div className="capacity-card-content">
            <span className="capacity-card-eyebrow">
              Built for different needs <i aria-hidden="true" />
            </span>
            <h2 id="capacity-title">
              Capacity for your <span>cargo.</span>
            </h2>
            <p>
              Explore vehicle options and share your goods dimensions so our
              team can match the right capacity.
            </p>
            <Link href="/fleet" className="capacity-card-link">
              Explore our fleet <ArrowRight size={20} />
            </Link>
          </div>
          <div className="capacity-card-art" aria-hidden="true">
            <Image
              src="/media/capacity/fleet.png"
              alt=""
              fill
              sizes="(max-width: 800px) 90vw, 500px"
            />
          </div>
        </article>
        <article
          className="capacity-card industries-card"
          aria-labelledby="industries-title"
        >
          <div className="capacity-card-content">
            <span className="capacity-card-eyebrow">
              Industries we serve <i aria-hidden="true" />
            </span>
            <h2 id="industries-title">
              Supporting everyday <span>commerce.</span>
            </h2>
            <p>
              Manufacturing · Retail · Automotive · Agriculture · Construction ·
              Consumer goods
            </p>
            <Link href="/industries" className="capacity-card-link">
              Explore industries <ArrowRight size={20} />
            </Link>
          </div>
          <div className="capacity-card-art" aria-hidden="true">
            <Image
              src="/media/capacity/industries.png"
              alt=""
              fill
              sizes="(max-width: 800px) 90vw, 500px"
            />
          </div>
        </article>
      </div>
    </section>
  );
}
