"use client";
import { useState } from "react";
import Link from "next/link";
import { UserRound, UsersRound, ShieldCheck } from "lucide-react";
import { AuthForm } from "./forms";
import type { LoginRole } from "./login-frame";
import { AppBrand } from "./app-brand";
import styles from "./mobile-login.module.css";
const roles = [
  { id: "customer", label: "Customer", icon: UserRound },
  { id: "employee", label: "Employee", icon: UsersRound },
  { id: "admin", label: "Admin", icon: ShieldCheck },
] as const;
export function MobileLogin() {
  const [role, setRole] = useState<LoginRole>("customer");
  return (
    <div className={styles.page} data-screen="connect-login">
      <div className={styles.inner}>
        <div className={styles.logo}>
          <AppBrand />
        </div>
        <h1>Welcome Back!</h1>
        <p className={styles.description}>
          {role === "customer"
            ? "Sign in to manage your shipments."
            : role === "admin"
              ? "Sign in to manage your operations."
              : "Sign in to your employee workspace."}
        </p>
        <div className={styles.roles} aria-label="Choose your login">
          {roles.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={role === id}
              onClick={() => setRole(id)}
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <AuthForm
          key={role}
          mode="login"
          callbackUrl="/app/dashboard"
          compact
        />
        <div className={styles.account}>
          {role === "customer" ? (
            <>
              <span>New to Saran Speed Ways?</span>
              <Link href="/register">Create an account</Link>
            </>
          ) : (
            <>
              <span>Need access to this workspace?</span>
              <Link href="/contact">Contact your team</Link>
            </>
          )}
        </div>
        <p className={styles.secure}>
          <ShieldCheck size={14} />
          Your account. Your workspace. Secure access.
        </p>
      </div>
    </div>
  );
}
