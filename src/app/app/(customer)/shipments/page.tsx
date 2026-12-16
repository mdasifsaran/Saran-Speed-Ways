import {
  requireCustomer,
  customerPagination,
  customerPageSize,
} from "@/lib/customer-portal";
import { db } from "@/lib/db";
import {
  CustomerPage,
  CustomerShipments,
  CustomerPagination,
} from "@/components/customer-sections";

export const metadata = { title: "Your shipments" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireCustomer();
  const where = { booking: { customerId: user.id } };
  const total = await db.shipment.count({ where });
  const { page, pages, skip } = customerPagination(
    (await searchParams).page,
    total,
  );
  const shipments = await db.shipment.findMany({
    where,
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
    skip,
    take: customerPageSize,
  });
  return (
    <CustomerPage
      title="Your shipments"
      description="Every shipment linked to your account, with its current recorded status."
    >
      <CustomerShipments shipments={shipments} />
      <CustomerPagination
        path="/app/shipments"
        page={page}
        pages={pages}
        total={total}
      />
    </CustomerPage>
  );
}
