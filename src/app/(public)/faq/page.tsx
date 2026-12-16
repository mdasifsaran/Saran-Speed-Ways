import { publicRead } from "@/lib/public-content";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { title: "Frequently asked questions" };
export default async function Page() {
  const faqs = await publicRead(
    "faq:fAQ",
    () => db.fAQ.findMany({ where: { status: "PUBLISHED" } }),
    [],
  );
  return (
    <section className="section">
      <div className="container faq">
        <h1 className="page-title">Frequently asked questions</h1>
        {faqs.length ? (
          faqs.map((f) => (
            <details key={f.id}>
              <summary>{f.question}</summary>
              <p>{f.answer}</p>
            </details>
          ))
        ) : (
          <p>
            For booking, pricing or service questions, please contact our team.
          </p>
        )}
      </div>
    </section>
  );
}
