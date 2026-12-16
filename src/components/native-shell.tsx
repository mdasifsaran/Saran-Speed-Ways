"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  MapPin,
  Menu,
  Package,
  Receipt,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { PortalLink as Link } from "./portal-link";
import { Logout } from "./forms";
import { can } from "@/lib/permissions";
import { portalBase } from "@/lib/portal";
import { AppBrand } from "./app-brand";
import styles from "./native-shell.module.css";

export function NativeShell({
  children,
  navigation,
  user,
}: {
  children: React.ReactNode;
  navigation: React.ReactNode;
  user: { name: string; role: string };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [navigating, startNavigation] = useTransition();
  useEffect(() => {
    const back = () => setMenuOpen(false);
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  const openMenu = () => {
    if (!menuOpen)
      window.history.pushState(
        { ...window.history.state, saranMenu: true },
        "",
        window.location.pathname + window.location.search + "#app-menu",
      );
    setMenuOpen(true);
  };
  const closeMenu = () => {
    setMenuOpen(false);
    if (window.location.hash === "#app-menu") window.history.back();
  };
  const navigateMenu = (event: React.MouseEvent<HTMLElement>) => {
    const anchor = (event.target as HTMLElement).closest("a");
    if (!anchor) return;
    const url = new URL(anchor.href);
    if (url.origin !== window.location.origin) return;
    event.preventDefault();
    setMenuOpen(false);
    startNavigation(() => router.replace(url.pathname + url.search + url.hash));
  };
  const customer = user.role === "CUSTOMER";
  const base = portalBase(user.role);
  const home = customer ? "/app/dashboard" : base + "/dashboard";
  const root = pathname === home || pathname === "/portal/dashboard";
  const profile = customer ? "/app/account" : base + "/profile";
  const updates = customer ? "/app/updates" : base + "/notifications";
  const titles: Record<string, string> = {
    dashboard: "Overview",
    tracking: "Track Shipment",
    shipments: customer ? "Your Shipments" : "Shipments",
    updates: "Notifications",
    account: "My Profile",
    "booking-history": "My Orders",
    bookings: "Bookings",
    notifications: "Notifications",
    employees: "People & Sharing",
    profile: "My Profile",
    invoices: "Invoices",
    payments: "Payments",
    quotations: "Quotations",
    customers: "Customers",
    vehicles: "Vehicles",
    drivers: "Drivers",
    reports: "Reports",
    maintenance: "Maintenance",
    support: "Help & Support",
  };
  const segments = pathname.split("/").filter(Boolean);
  const section = segments[1] ?? "dashboard";
  const detail = segments.length > 2;
  const title = detail
    ? segments.at(-1) === "new"
      ? section === "bookings"
        ? "Book Transport"
        : "New " + (titles[section] ?? "Record")
      : segments.at(-1) === "edit"
        ? "Edit Details"
        : section === "bookings"
          ? "Shipment Details"
          : "Record Details"
    : (titles[section] ?? section.replaceAll("-", " "));
  const tabs = customer
    ? [
        { href: home, label: "Overview", icon: LayoutDashboard },
        { href: "/app/booking-history", label: "Orders", icon: ClipboardList },
        { href: "/app/tracking", label: "Track", icon: MapPin },
        { href: profile, label: "Profile", icon: UserRound },
      ]
    : [
        { href: home, label: "Overview", icon: LayoutDashboard },
        ...(can(user.role, "bookings") || user.role === "DRIVER"
          ? [
              {
                href: base + "/bookings",
                label: "Bookings",
                icon: ClipboardList,
              },
            ]
          : can(user.role, "invoices")
            ? [{ href: base + "/invoices", label: "Invoices", icon: Receipt }]
            : can(user.role, "vehicles")
              ? [{ href: base + "/vehicles", label: "Fleet", icon: Truck }]
              : [{ href: base + "/support", label: "Support", icon: Bell }]),
        ...(can(user.role, "shipments") || user.role === "DRIVER"
          ? [{ href: base + "/shipments", label: "Shipments", icon: Package }]
          : [{ href: updates, label: "Updates", icon: Bell }]),
        { href: profile, label: "Profile", icon: UserRound },
      ];
  return (
    <div className={styles.app} data-native-app="true">
      {navigating && (
        <span
          className="navigation-progress"
          role="status"
          aria-label="Opening page"
        />
      )}
      <header className={styles.header} inert={menuOpen}>
        {root ? (
          <button aria-label="Open menu" onClick={openMenu}>
            <Menu size={22} />
          </button>
        ) : (
          <Link href={detail ? base + "/" + section : home} aria-label="Back">
            <ArrowLeft size={21} />
          </Link>
        )}
        {root ? <AppBrand compact /> : <h1>{title}</h1>}
        <Link href={updates} aria-label="Notifications">
          <Bell size={20} />
        </Link>
      </header>
      <main className={styles.content} inert={menuOpen}>
        {children}
      </main>
      <nav
        className={styles.bottomNav}
        aria-label="App navigation"
        inert={menuOpen}
      >
        {tabs.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            prefetch={true}
            data-active={
              pathname === href ||
              pathname.startsWith(href + "/") ||
              pathname === href.replace(base, "/portal")
            }
          >
            <Icon size={21} />
            <span>{label}</span>
          </Link>
        ))}
        <button onClick={openMenu} aria-label="Open more options">
          <Menu size={21} />
          <span>More</span>
        </button>
      </nav>
      {menuOpen && (
        <div
          className={styles.menuOverlay}
          role="dialog"
          aria-modal="true"
          aria-label="App menu"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeMenu();
          }}
        >
          <header className={styles.menuHero}>
            <button autoFocus aria-label="Close menu" onClick={closeMenu}>
              <X size={23} />
            </button>
            <AppBrand light />
            <p>{user.name}</p>
            <span>
              {customer ? "Customer space" : user.role.replaceAll("_", " ")}
            </span>
          </header>
          <nav
            className={styles.menuLinks}
            aria-label="All app pages"
            onClickCapture={navigateMenu}
          >
            {navigation}
          </nav>
          <div className={styles.menuFooter} onClickCapture={navigateMenu}>
            <Link href={profile}>
              <UserRound size={18} />
              My profile
              <ChevronRight size={16} />
            </Link>
            <Logout mobile />
          </div>
        </div>
      )}
    </div>
  );
}
