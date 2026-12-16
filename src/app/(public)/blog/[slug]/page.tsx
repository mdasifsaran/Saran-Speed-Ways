import { publicRead } from "@/lib/public-content";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const b = await publicRead(
    "blog/[slug]:blog",
    () =>
      db.blog.findFirst({
        where: { slug: slug, status: "PUBLISHED" },
      }),
    null,
  );
  return { title: b?.title, description: b?.description };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const b = await publicRead(
    "blog/[slug]:blog",
    () =>
      db.blog.findFirst({
        where: { slug: slug, status: "PUBLISHED" },
      }),
    null,
  );
  if (!b) notFound();
  return (
    <section className="section white">
      <article className="container prose">
        <span className="section-label">News & insights</span>
        <h1 className="page-title">{b.title}</h1>
        <p className="muted">{b.createdAt.toLocaleDateString()}</p>
        {b.body}
      </article>
    </section>
  );
}
