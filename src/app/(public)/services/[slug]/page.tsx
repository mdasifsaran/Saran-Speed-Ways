import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { services } from "@/lib/content";
import { serviceDetails, serviceGroups } from "@/lib/service-details";
import {
  MarketingHero,
  MarketingTitle,
  MarketingLink,
  MarketingChecklist,
  ServiceCard,
} from "@/components/marketing-page";
export function generateStaticParams() {
  return services.map((s) => ({ slug: s[0] }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((x) => x[0] === slug);
  return {
    title: s?.[1],
    description: s?.[2],
    alternates: { canonical: `/services/${slug}` },
  };
}
export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = services.find((s) => s[0] === slug);
  const detail = serviceDetails[slug];
  if (!service || !detail) notFound();
  const relatedSlugs = serviceGroups
    .find((g) => g.slugs.includes(slug))!
    .slugs.filter((x) => x !== slug)
    .slice(0, 3);
  return (
    <div className="marketing-page" data-page="services">
      <MarketingHero
        eyebrow={detail.eyebrow}
        breadcrumb={service[1]}
        title={
          <>
            {service[1]}
            <span className="marketing-orange">.</span>
          </>
        }
        description={service[2]}
        image={detail.image}
        imageLabel="Planned around your requirements"
      >
        <MarketingLink href="/quote">Request a quotation</MarketingLink>
        <MarketingLink href="/contact#enquiry" secondary>
          Ask about this service
        </MarketingLink>
      </MarketingHero>
      <section className="marketing-section marketing-white">
        <div className="container service-detail-grid">
          <article>
            <Link
              href="/services#service-catalogue"
              className="marketing-back-link"
            >
              <ArrowLeft size={16} />
              All services
            </Link>
            <MarketingTitle
              eyebrow="The service, explained"
              title={
                <>
                  Transport planned <em>around you.</em>
                </>
              }
            />
            <p className="marketing-lead">{detail.overview}</p>
            <h3 className="service-detail-subtitle">When this service fits</h3>
            <p>{detail.suitable}</p>
            <h3 className="service-detail-subtitle">What we coordinate</h3>
            <MarketingChecklist items={detail.includes} />
          </article>
          <aside className="service-preparation-card">
            <span className="marketing-icon">
              <FileText size={26} />
            </span>
            <h2>
              A little detail.
              <br />A better transport plan.
            </h2>
            <p>Have these details ready when you request a quotation.</p>
            <MarketingChecklist items={detail.preparation} />
            <MarketingLink href="/quote">Start your request</MarketingLink>
            <small>
              Capacity and service arrangements are confirmed with your
              quotation.
            </small>
          </aside>
        </div>
      </section>
      <section className="marketing-section marketing-white">
        <div className="container">
          <MarketingTitle
            eyebrow="More ways to move"
            title={
              <>
                Explore related <em>services.</em>
              </>
            }
          />
          <div className="service-catalogue-grid">
            {relatedSlugs.map((key, index) => (
              <ServiceCard
                key={key}
                service={services.find((s) => s[0] === key)!}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
