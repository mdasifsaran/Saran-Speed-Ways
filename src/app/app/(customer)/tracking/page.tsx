import { MapPin } from "lucide-react";
import { requireCustomer } from "@/lib/customer-portal";
import { CustomerPage } from "@/components/customer-sections";
import { Tracking } from "@/components/tracking";
import styles from "@/components/admin-dashboard.module.css";

export const metadata = { title: "Track shipment" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tracking?: string }>;
}) {
  await requireCustomer();
  const query = await searchParams;
  const tracking =
    typeof query.tracking === "string" ? query.tracking.slice(0, 60) : "";
  return (
    <CustomerPage
      title="Track shipment"
      description="Follow your shipment’s latest recorded progress using its LR number."
    >
      <section className={styles.trackingCard}>
        <div className={styles.cardHeading}>
          <div>
            <h2>Where’s my shipment?</h2>
            <p className={styles.cardDescription}>
              Enter the LR number from your booking confirmation.
            </p>
          </div>
          <MapPin size={26} />
        </div>
        <div className={styles.trackingForm}>
          <Tracking key={tracking ?? ""} initial={tracking?.slice(0, 60)} />
        </div>
      </section>
    </CustomerPage>
  );
}
