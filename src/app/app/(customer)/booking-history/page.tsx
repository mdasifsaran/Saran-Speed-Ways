import {
  requireCustomer,
  customerPagination,
  customerPageSize,
} from "@/lib/customer-portal";
import { db } from "@/lib/db";
import {
  CustomerPage,
  CustomerBookingHistory,
  CustomerPagination,
} from "@/components/customer-sections";

export const metadata = { title: "Your Booking History" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireCustomer();
  const where = { customerId: user.id };
  const total = await db.booking.count({ where });
  const { page, pages, skip } = customerPagination(
    (await searchParams).page,
    total,
  );
  const bookings = await db.booking.findMany({
    where,
    select: {
      id: true,
      number: true,
      createdAt: true,
      pickupCity: true,
      deliveryCity: true,
      status: true,
      demo: true,
      packages: true,
      shipment: { select: { lrNumber: true } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip,
    take: customerPageSize,
  });
  return (
    <CustomerPage
      title="Your Booking History"
      description="Your complete booking record, from new requests to completed and cancelled journeys."
    >
      <CustomerBookingHistory bookings={bookings} />
      <CustomerPagination
        path="/app/booking-history"
        page={page}
        pages={pages}
        total={total}
      />
    </CustomerPage>
  );
}
