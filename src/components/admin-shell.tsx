"use client";

import { useState } from "react";
import { ArrowUpRight, Bell, ChevronDown, Menu, Truck, X } from "lucide-react";
import { PortalLink as Link } from "./portal-link";
import { Logout } from "./forms";
import styles from "./admin-dashboard.module.css";
import { NativeShell } from "./native-shell";

export function AdminShell({
  children,
  navigation,
  user,
  native,
}: {
  children: React.ReactNode;
  navigation: React.ReactNode;
  user: { name: string; role: string };
  native: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const customer = user.role === "CUSTOMER";
  const admin = ["SUPER_ADMIN", "ADMIN"].includes(user.role);
  const home = customer ? "/app/dashboard" : "/portal/dashboard";
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  if (native)
    return (
      <NativeShell user={user} navigation={navigation}>
        {children}
      </NativeShell>
    );
  return (
    <div
      className={styles.shell}
      data-collapsed={collapsed}
      data-mobile-open={mobileOpen}
      onKeyDown={(event) => {
        if (event.key === "Escape") setMobileOpen(false);
      }}
    >
      <button
        className={styles.scrim}
        onClick={() => setMobileOpen(false)}
        aria-label="Close navigation"
        tabIndex={mobileOpen ? 0 : -1}
      />
      <aside
        className={styles.sidebar}
        id="workspace-navigation"
        aria-label={
          customer
            ? "Customer navigation"
            : admin
              ? "Admin navigation"
              : "Employee navigation"
        }
      >
        <Link
          className={styles.brand}
          href={home}
          aria-label="Saran Speed Ways dashboard"
        >
          <span className={styles.brandMark}>
            <Truck size={47} strokeWidth={1.6} />
          </span>
          <strong>
            SARAN
            <br />
            SPEED WAYS
          </strong>
          <small>TRANSPORT &amp; LOGISTICS</small>
        </Link>
        <p className={styles.sideLabel}>
          {customer
            ? "CUSTOMER SPACE"
            : admin
              ? "ADMIN CONTROL"
              : "EMPLOYEE WORKSPACE"}
        </p>
        <nav className={styles.navigation} onClick={() => setMobileOpen(false)}>
          {navigation}
        </nav>
        <div className={styles.sideFooter}>YOUR BUSINESS. OUR DRIVE.</div>
      </aside>
      <div className={styles.workspace}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <button
              className={`${styles.iconButton} ${styles.desktopToggle}`}
              aria-label={collapsed ? "Show navigation" : "Hide navigation"}
              aria-controls="workspace-navigation"
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(!collapsed)}
            >
              <Menu size={21} />
            </button>
            <button
              className={`${styles.iconButton} ${styles.mobileToggle}`}
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              aria-controls="workspace-navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
            <span>Your workspace</span>
            <span className={styles.slash}>/</span>
            <strong>{user.role.replaceAll("_", " ")}</strong>
          </div>
          <div className={styles.topActions}>
            {!native && (
              <Link href="/" className={styles.visit}>
                Visit website <ArrowUpRight size={15} />
              </Link>
            )}
            <Link
              href={customer ? "/app/updates" : "/portal/notifications"}
              className={styles.notification}
              aria-label="View notifications"
            >
              <Bell size={23} />
            </Link>
            <details className={styles.profile}>
              <summary>
                <span className={styles.avatar}>{initials}</span>
                <span className={styles.userName}>{user.name}</span>
                <ChevronDown size={15} />
              </summary>
              <div className={styles.profileMenu}>
                <Link href={customer ? "/app/account" : "/portal/profile"}>
                  My profile
                </Link>
                <Logout mobile={native} />
              </div>
            </details>
          </div>
        </header>
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
