import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Package,
  Truck,
  Warehouse,
} from "lucide-react";
import { services } from "@/lib/content";

const featured = [
  { service: services[0], Icon: Truck, image: "truck", theme: "blue" },
  { service: services[1], Icon: Package, image: "parcels", theme: "coral" },
  { service: services[8], Icon: Warehouse, image: "warehouse", theme: "green" },
];

export function HomeServices({
  allServicesHref = "/services",
}: {
  allServicesHref?: string;
}) {
  return (
    <section
      className="home-services"
      id="home-services"
      aria-labelledby="home-services-title"
    >
      <div className="container">
        <div className="home-services-heading">
          <div>
            <span className="home-services-eyebrow">
              What we do <i aria-hidden="true" />
            </span>
            <h2 id="home-services-title">
              Every load has a solution<span>.</span>
            </h2>
            <p>
              Flexible logistics services, built around the way your business
              moves.
            </p>
          </div>
          <Link href={allServicesHref} className="home-services-all">
            Explore all services <ArrowUpRight size={19} />
          </Link>
        </div>
        <div className="home-services-grid">
          {featured.map(({ service, Icon, image, theme }) => (
            <Link
              className={`home-service-card service-${theme}`}
              href={`/services/${service[0]}`}
              key={service[0]}
              aria-labelledby={`service-title-${image}`}
            >
              <div className="home-service-content">
                <span className="home-service-icon">
                  <Icon size={32} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h3 id={`service-title-${image}`}>{service[1]}</h3>
                <p>{service[2]}</p>
                <span className="home-service-link">
                  Explore service <ArrowRight size={20} />
                </span>
              </div>
              <div className="home-service-art" aria-hidden="true">
                <Image
                  src={`/media/services/${image}.png`}
                  alt=""
                  fill
                  sizes="(max-width: 700px) 90vw, (max-width: 1000px) 46vw, 400px"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
