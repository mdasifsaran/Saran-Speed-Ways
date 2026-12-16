import { nativeAppRequest } from "@/lib/mobile";
import { redirect } from "next/navigation";
import Link from "next/link";
import { UserRound, UsersRound, ShieldCheck } from "lucide-react";
import { CustomerLogin } from "./customer-login";
import { AuthForm } from "./forms";
import { LoginFrame, type LoginRole } from "./login-frame";
import { phoneConfigured } from "@/lib/phone-auth";
import { trackingReturnPath } from "@/lib/login-return";
import styles from "./login-page.module.css";
const portals = [
  { id: "customer", label: "Customer", icon: UserRound },
  { id: "employee", label: "Employee", icon: UsersRound },
  { id: "admin", label: "Admin", icon: ShieldCheck },
] as const;
export async function LoginPage({
  portal = "customer",
  error,
  callbackUrl,
}: {
  portal?: LoginRole;
  error?: string;
  callbackUrl?: string;
}) {
  if (await nativeAppRequest()) redirect("/app");
  const trackingReturn = trackingReturnPath(callbackUrl);
  return (
    <LoginFrame
      portal={portal}
      navigation={
        <nav className={styles.portals} aria-label="Choose your login">
          {portals.map(({ id, label, icon: Icon }) => (
            <Link
              key={id}
              href={`/${id}/login${trackingReturn && id === "customer" ? "?" + new URLSearchParams({ callbackUrl: trackingReturn }) : ""}`}
              aria-current={portal === id ? "page" : undefined}
            >
              <Icon size={21} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
      }
    >
      {error && (
        <div className="notice" role="alert">
          Sign-in could not be completed. Use your existing sign-in method or
          contact support.
        </div>
      )}
      {portal === "customer" ? (
        <CustomerLogin
          callbackUrl={trackingReturn}
          google={
            !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
          }
          apple={
            !!(process.env.APPLE_CLIENT_ID && process.env.APPLE_CLIENT_SECRET)
          }
          phone={phoneConfigured()}
        />
      ) : (
        <AuthForm mode="login" />
      )}
    </LoginFrame>
  );
}
