import { publicRead } from "@/lib/public-content";
import Link from "next/link";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { title: "News & insights" };
export default async function Page() {
  const posts = await publicRead(
    "blog:blog",
    () =>
      db.blog.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    [],
  );
  return (
    <section className="section">
      <div className="container">
        <span className="section-label">From the road</span>
        <h1 className="page-title">News & insights</h1>
        {posts.length ? (
          <div className="grid three">
            {posts.map((p) => (
              <Link className="card" href={"/blog/" + p.slug} key={p.id}>
                <p>{p.createdAt.toLocaleDateString()}</p>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <span className="service-link">Read article →</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty card">
            Company news and logistics insights will appear here when published.
          </div>
        )}
      </div>
    </section>
  );
}
