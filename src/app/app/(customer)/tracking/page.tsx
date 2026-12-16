import { MapPin } from "lucide-react";
import { requireCustomer } from "@/lib/customer-portal";
import {
  CustomerPage,
  CustomerShipments,
} from "@/components/customer-sections";
import { nativeAppRequest } from "@/lib/mobile";
import { db } from "@/lib/db";
import { Tracking } from "@/components/tracking";
import styles from "@/components/admin-dashboard.module.css";

export const metadata = { title: "Track shipment" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tracking?: string }>;
}) {
  const user = await requireCustomer();
  const native = await nativeAppRequest();
  const recent = native
    ? await db.shipment.findMany({
        where: { booking: { customerId: user.id } },
        select: {
          id: true,
          lrNumber: true,
          createdAt: true,
          booking: {
            select: {
              pickupCity: true,
              deliveryCity: true,
              status: true,
              demo: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 3,
      })
    : [];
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
          <Tracking
            key={tracking ?? ""}
            initial={tracking?.slice(0, 60)}
            compact={native}
          />
        </div>
      </section>
      {!!recent.length && <CustomerShipments shipments={recent} preview />}
    </CustomerPage>
  );
}
