import {
  Bell,
  History,
  LayoutDashboard,
  MapPin,
  Package,
  UserRound,
} from "lucide-react";
import { requireCustomer } from "@/lib/customer-portal";
import { nativeAppRequest } from "@/lib/mobile";
import { AdminShell } from "@/components/admin-shell";
import { PortalLink as Link, PortalProvider } from "@/components/portal-link";

export const dynamic = "force-dynamic";
const navigation = [
  ["/app/dashboard", "Overview", LayoutDashboard],
  ["/app/tracking", "Track shipment", MapPin],
  ["/app/shipments", "Your shipments", Package],
  ["/app/updates", "Your updates", Bell],
  ["/app/account", "Your account", UserRound],
  ["/app/booking-history", "Your Booking History", History],
] as const;

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireCustomer();
  const native = await nativeAppRequest();
  return (
    <PortalProvider base="/customer">
      <AdminShell
        user={user}
        native={native}
        navigation={navigation.map(([href, label, Icon]) => (
          <Link key={href} href={href} className="navitem">
            <Icon size={20} />
            {label}
          </Link>
        ))}
      >
        {children}
      </AdminShell>
    </PortalProvider>
  );
}
