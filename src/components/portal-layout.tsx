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
import { Logo } from "./public-layout";
import { Logout } from "./forms";
import { can } from "@/lib/permissions";
import { AdminShell } from "./admin-shell";
const links = [
  ["dashboard", "Overview", LayoutDashboard],
  ["bookings", "Bookings", ClipboardList],
  ["shipments", "Shipments", Package],
  ["quotations", "Quotations", FileText],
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
  if (["SUPER_ADMIN", "ADMIN"].includes(user.role)) {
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
                can(user.role, key),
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
  return (
    <PortalProvider base={portalBase(user.role)}>
      <aside className="sidebar">
        <Logo />
        <div className="portal-identity">
          {["SUPER_ADMIN", "ADMIN"].includes(user.role)
            ? "ADMIN CONTROL"
            : "EMPLOYEE WORKSPACE"}
        </div>
        <div className="sidebar-links">
          {links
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
                <Icon size={17} />
                {title}
              </Link>
            ))}
        </div>
        <div className="side-label">SARAN SPEED WAYS · TMS</div>
      </aside>
      <div className="workspace">
        <header className="workspace-top">
          <span style={{ fontSize: 12, color: "#69788b" }}>
            Your workspace{" "}
            <span style={{ marginLeft: 10, color: "#142b49" }}>
              {" "}
              / {user.role.replaceAll("_", " ")}
            </span>
          </span>
          <div className="flex">
            {!native && (
              <Link href="/" className="muted">
                Visit website ↗
              </Link>
            )}
            <span style={{ fontWeight: 650, fontSize: 13 }}>{user.name}</span>
            <Logout mobile={native} />
          </div>
        </header>
        <main className="workspace-main">{children}</main>
      </div>
    </PortalProvider>
  );
}
