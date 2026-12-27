import { nativeAppRequest } from "@/lib/mobile";
import { PortalLink as Link, PortalProvider } from "./portal-link";
import { portalBase } from "@/lib/portal";
import {
  LayoutDashboard,
  Package,
  Truck,
  Users,
  Receipt,
  MapPin,
  Building2,
  Warehouse,
  MessageSquare,
  FileText,
  Bell,
  Settings,
  ClipboardList,
  Wallet,
  Globe,
  BarChart3,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { can } from "@/lib/permissions";
import { AdminShell } from "./admin-shell";
const links = [
  ["dashboard", "Overview", LayoutDashboard],
  ["bookings", "Bookings", ClipboardList],
  ["shipments", "Shipments", Package],
  ["quotations", "Quotations", FileText],
  ["fare-settings", "Fare settings", Receipt],
  ["customers", "Customers", Users],
  ["vehicles", "Vehicles", Truck],
  ["drivers", "Drivers", Users],
  ["maintenance", "Maintenance", Settings],
  ["routes", "Routes", MapPin],
  ["branches", "Branches", Building2],
  ["warehouses", "Warehouses", Warehouse],
  ["invoices", "Invoices", Receipt],
  ["payments", "Payments", Wallet],
  ["expenses", "Expenses", Wallet],
  ["reports", "Reports", BarChart3],
  ["addresses", "Saved addresses", MapPin],
  ["support", "Support tickets", MessageSquare],
  ["notifications", "Notifications", Bell],
  ["employees", "People and Sharing", Users],
  ["roles", "Roles & permissions", ShieldCheck],
  ["cms", "Website content", Globe],
  ["blogs", "Blog posts", BookOpen],
  ["testimonials", "Testimonials", MessageSquare],
  ["faqs", "FAQs", MessageSquare],
  ["contact", "Contact enquiries", MessageSquare],
  ["coupons", "Discount codes", Receipt],
  ["templates", "Notification templates", Bell],
  ["audit-logs", "Audit logs", ClipboardList],
  ["settings", "System settings", Settings],
  ["profile", "My profile", Users],
] as const;
export async function PortalLayout({
  children,
  user,
}: {
  children: React.ReactNode;
  user: { name: string; role: string };
}) {
  const native = await nativeAppRequest();
  return (
    <PortalProvider base={portalBase(user.role)}>
      <AdminShell
        user={user}
        native={native}
        navigation={links
          .filter(
            ([key]) =>
              key === "dashboard" ||
              ["notifications", "profile"].includes(key) ||
              (user.role === "DRIVER"
                ? ["bookings", "shipments"].includes(key)
                : can(user.role, key)),
          )
          .map(([key, title, Icon]) => (
            <Link key={key} className="navitem" href={"/portal/" + key}>
              <Icon size={20} />
              {title}
            </Link>
          ))}
      >
        {children}
      </AdminShell>
    </PortalProvider>
  );
}
