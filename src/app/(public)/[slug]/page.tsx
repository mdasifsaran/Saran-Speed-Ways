import { publicRead } from "@/lib/public-content";
import { notFound } from "next/navigation";
import Link from "next/link";
import { publicPages } from "@/lib/content";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    title: publicPages[slug]?.title ?? slug,
    alternates: { canonical: "/" + slug },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cms = await publicRead(
      "[slug]:websiteContent",
      () =>
        db.websiteContent.findFirst({
          where: { slug, status: "PUBLISHED" },
        }),
      null,
    ),
    content = cms ?? publicPages[slug];
  if (!content) notFound();
  const branches = ["branches", "network", "locations"].includes(slug)
    ? await publicRead(
        "[slug]:branch",
        () => db.branch.findMany({ where: { status: "ACTIVE" } }),
        [],
      )
    : [];
  return (
    <>
      <div className="page-heading">
        <div className="container">
          <span className="section-label">SARAN SPEED WAYS</span>
          <h1 className="page-title">{content.title}</h1>
        </div>
      </div>
      <section className="section white">
        <div className="container">
          <article className="prose">{content.body}</article>
          {branches.length > 0 && (
            <div className="grid three spacer">
              {branches.map((b) => (
                <div className="card" key={b.id}>
                  <h3>{b.name}</h3>
                  <p>
                    {b.address}, {b.city}, {b.state} {b.pin}
                  </p>
                  <a href={"tel:" + b.phone}>{b.phone}</a>
                </div>
              ))}
            </div>
          )}
          <div className="button-row">
            <Link href="/quote" className="btn">
              Discuss your requirements →
            </Link>
            <Link href="/contact" className="btn secondary">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
