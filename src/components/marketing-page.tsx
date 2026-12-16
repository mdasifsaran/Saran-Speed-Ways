import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Package,
  Truck,
  Warehouse,
} from "lucide-react";

export function MarketingHero({
  eyebrow,
  title,
  description,
  image,
  imageLabel,
  breadcrumb,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  image: string;
  imageLabel: string;
  breadcrumb: string;
  children?: ReactNode;
}) {
  return (
    <section className="marketing-hero">
      <div className="container marketing-hero-grid">
        <div className="marketing-hero-copy">
          <nav className="marketing-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page">{breadcrumb}</span>
          </nav>
          <span className="marketing-eyebrow">
            <i aria-hidden="true" />
            {eyebrow}
          </span>
          <h1>{title}</h1>
          <p>{description}</p>
          {children && <div className="marketing-actions">{children}</div>}
        </div>
        <div className="marketing-hero-visual">
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 850px) 100vw, 55vw"
            preload
          />
          <span className="marketing-visual-caption">
            <span aria-hidden="true" />
            {imageLabel}
          </span>
        </div>
      </div>
    </section>
  );
}

export function MarketingTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
}) {
  return (
    <div className="marketing-section-heading">
      <span className="marketing-eyebrow">
        {eyebrow}
        <i aria-hidden="true" />
      </span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

export function MarketingLink({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`marketing-button${secondary ? " is-secondary" : ""}`}
    >
      {children}
      <ArrowRight size={18} aria-hidden="true" />
    </Link>
  );
}

export function MarketingChecklist({ items }: { items: readonly string[] }) {
  return (
    <ul className="marketing-checklist">
      {items.map((item) => (
        <li key={item}>
          <Check size={17} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function ServiceCard({
  service,
  index = 0,
}: {
  service: readonly [string, string, string];
  index?: number;
}) {
  const storage = /warehousing|supply-chain/.test(service[0]);
  const parcel = /parcel|part-truck|express|commercial/.test(service[0]);
  const Icon = storage ? Warehouse : parcel ? Package : Truck;
  return (
    <Link
      href={`/services/${service[0]}`}
      className={`catalogue-card catalogue-tone-${index % 3}`}
    >
      <div className="catalogue-card-top">
        <span className="marketing-icon">
          <Icon size={27} aria-hidden="true" />
        </span>
        <ArrowRight size={22} aria-hidden="true" />
      </div>
      <h3>{service[1]}</h3>
      <p>{service[2]}</p>
      <span className="catalogue-card-link">
        Explore service <ArrowRight size={16} aria-hidden="true" />
      </span>
    </Link>
  );
}
