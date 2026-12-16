import {
  requireCustomer,
  customerPagination,
  customerPageSize,
} from "@/lib/customer-portal";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import Link from "next/link";
import styles from "@/components/admin-dashboard.module.css";
import {
  CustomerPage,
  CustomerBookingHistory,
  CustomerPagination,
} from "@/components/customer-sections";

export const metadata = { title: "Your Booking History" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  const user = await requireCustomer();
  const query = await searchParams;
  const status = ["in-transit", "delivered", "cancelled"].includes(
    query.status ?? "",
  )
    ? query.status!
    : "all";
  const where: Prisma.BookingWhereInput = {
    customerId: user.id,
    ...(status === "all"
      ? {}
      : {
          status:
            status === "in-transit"
              ? "IN_TRANSIT"
              : status === "delivered"
                ? "DELIVERED"
                : "CANCELLED",
        }),
  };
  const total = await db.booking.count({ where });
  const { page, pages, skip } = customerPagination(query.page, total);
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
      <nav className={styles.orderFilters} aria-label="Filter orders">
        {[
          ["all", "All"],
          ["in-transit", "In Transit"],
          ["delivered", "Delivered"],
          ["cancelled", "Cancelled"],
        ].map(([value, label]) => (
          <Link
            key={value}
            href={
              "/app/booking-history?" + new URLSearchParams({ status: value })
            }
            aria-current={status === value ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <CustomerBookingHistory bookings={bookings} />
      <CustomerPagination
        path="/app/booking-history"
        page={page}
        pages={pages}
        total={total}
        query={"status=" + status}
      />
    </CustomerPage>
  );
}
