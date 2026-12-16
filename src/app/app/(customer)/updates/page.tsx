import {
  requireCustomer,
  customerPagination,
  customerPageSize,
} from "@/lib/customer-portal";
import { db } from "@/lib/db";
import {
  CustomerPage,
  CustomerUpdates,
  CustomerPagination,
} from "@/components/customer-sections";

export const metadata = { title: "Your updates" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireCustomer();
  const where = { userId: user.id };
  const total = await db.notification.count({ where });
  const { page, pages, skip } = customerPagination(
    (await searchParams).page,
    total,
  );
  const notifications = await db.notification.findMany({
    where,
    select: {
      id: true,
      title: true,
      message: true,
      read: true,
      createdAt: true,
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip,
    take: customerPageSize,
  });
  return (
    <CustomerPage
      title="Your updates"
      description="All your shipment notifications and account updates in one place."
    >
      <CustomerUpdates notifications={notifications} />
      <CustomerPagination
        path="/app/updates"
        page={page}
        pages={pages}
        total={total}
      />
    </CustomerPage>
  );
}
