import { FareCalculator } from "@/components/fare-calculator";
import { MarketingHero } from "@/components/marketing-page";
export const metadata = {
  title: "Estimate Fare | Saran Speed Ways",
  description:
    "Calculate transport fare by distance, view each charge and request a quotation.",
  alternates: { canonical: "/quote" },
};
export default function Page() {
  return (
    <div className="marketing-page">
      <MarketingHero
        eyebrow="Every kilometre, clearly priced"
        breadcrumb="Estimate Fare"
        title={
          <>
            Plan your shipment.
            <br />
            <em>Know your fare.</em>
          </>
        }
        description="Calculate your transport estimate with current rates, distance and a clear breakdown of charges."
        image="/media/tracking/saran-truck.png"
        imageLabel="Your route. Your fare. Clearly explained."
      />
      <section className="marketing-section">
        <div className="container">
          <FareCalculator />
        </div>
      </section>
    </div>
  );
}
