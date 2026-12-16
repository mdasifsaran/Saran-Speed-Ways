import { redirect } from "next/navigation";
import {
  Bell,
  LayoutDashboard,
  MapPin,
  Package,
  UserRound,
} from "lucide-react";
import { currentUser } from "@/lib/auth";
import { loginDestination } from "@/lib/login-return";
import { nativeAppRequest } from "@/lib/mobile";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin-shell";
import { CustomerDashboard } from "@/components/customer-dashboard";
import { PortalLink as Link, PortalProvider } from "@/components/portal-link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Customer dashboard" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tracking?: string }>;
}) {
  const native = await nativeAppRequest();
  const user = await currentUser();
  if (!user) redirect(native ? "/app" : "/customer/login");
  if (user.role !== "CUSTOMER") redirect(loginDestination(user.role));
  const { tracking } = await searchParams;
  const [shipments, notifications, statuses, unread] = await Promise.all([
    db.shipment.findMany({
      where: { booking: { customerId: user.id } },
      include: {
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
      take: 8,
    }),
    db.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    db.booking.groupBy({
      by: ["status"],
      where: { customerId: user.id },
      _count: true,
    }),
    db.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  return (
    <PortalProvider base="/customer">
      <AdminShell
        user={user}
        native={native}
        navigation={
          <>
            <Link className="navitem" href="/app/tracking">
              <LayoutDashboard size={20} />
              Overview
            </Link>
            <a className="navitem" href="#track">
              <MapPin size={20} />
              Track shipment
            </a>
            <a className="navitem" href="#shipments">
              <Package size={20} />
              Your shipments
            </a>
            <a className="navitem" href="#updates">
              <Bell size={20} />
              Your updates
            </a>
            <a className="navitem" href="#account">
              <UserRound size={20} />
              Your account
            </a>
          </>
        }
      >
        <CustomerDashboard
          user={user}
          tracking={tracking}
          shipments={shipments}
          notifications={notifications}
          statuses={statuses}
          unread={unread}
        />
      </AdminShell>
    </PortalProvider>
  );
}
