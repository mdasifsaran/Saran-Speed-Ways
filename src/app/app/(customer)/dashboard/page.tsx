import { requireCustomer } from "@/lib/customer-portal";
import { db } from "@/lib/db";
import { CustomerDashboard } from "@/components/customer-dashboard";

export const metadata = { title: "Customer overview" };
export default async function Page() {
  const user = await requireCustomer();
  const [shipments, statuses, unread] = await Promise.all([
    db.shipment.findMany({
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
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
    }),
    db.booking.groupBy({
      by: ["status"],
      where: { customerId: user.id },
      _count: true,
    }),
    db.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  return (
    <CustomerDashboard
      user={user}
      shipments={shipments}
      statuses={statuses}
      unread={unread}
    />
  );
}
