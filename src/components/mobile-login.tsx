"use client";
import { useState } from "react";
import { UserRound, UsersRound, ShieldCheck } from "lucide-react";
import { AuthForm } from "./forms";
import { LoginFrame, type LoginRole } from "./login-frame";
import styles from "./login-page.module.css";
const roles = [
  { id: "customer", label: "Customer", icon: UserRound },
  { id: "employee", label: "Employee", icon: UsersRound },
  { id: "admin", label: "Admin", icon: ShieldCheck },
] as const;
export function MobileLogin() {
  const [role, setRole] = useState<LoginRole>("customer");
  return (
    <LoginFrame
      portal={role}
      native
      navigation={
        <div className={styles.portals} aria-label="Choose your login">
          {roles.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={role === id}
              onClick={() => setRole(id)}
            >
              <Icon size={21} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      }
    >
      <AuthForm key={role} mode="login" callbackUrl="/app/dashboard" />
    </LoginFrame>
  );
}
