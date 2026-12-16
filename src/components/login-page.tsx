import Link from "next/link";
import { TruckScene } from "./truck-scene";
import { CustomerLogin } from "./customer-login";
import { AuthForm } from "./forms";
import { phoneConfigured } from "@/lib/phone-auth";
import { trackingReturnPath } from "@/lib/login-return";
export function LoginPage({
  portal = "customer",
  error,
  callbackUrl,
}: {
  portal?: "customer" | "admin" | "employee";
  error?: string;
  callbackUrl?: string;
}) {
  const customer = portal === "customer";
  const trackingReturn = trackingReturnPath(callbackUrl);
  return (
    <div className="container">
      <div className="auth-shell">
        <aside className="auth-art">
          <span className="section-label">YOUR NEXT MOVE STARTS HERE</span>
          <h2>
            Less chasing.
            <br />
            More moving.
          </h2>
          <p className="muted">
            Shipment tracking and operations access.
            <br />
            The right access for every account.
          </p>
          <TruckScene />
        </aside>
        <section className="auth-form-panel">
          <span className="section-label">
            {customer
              ? "CUSTOMER SPACE"
              : portal === "admin"
                ? "ADMIN CONTROL"
                : "EMPLOYEE WORKSPACE"}
          </span>
          <h1>
            {customer
              ? "Welcome aboard."
              : portal === "admin"
                ? "Your command centre."
                : "Let’s get moving."}
          </h1>
          <p className="muted">
            {customer
              ? trackingReturn
                ? "Sign in to track your shipment on the home page."
                : "Sign in to view your shipment updates on the home page."
              : "Sign in with the account assigned to you."}
          </p>
          {error && (
            <div className="notice" role="alert">
              Sign-in could not be completed. If this email already has an
              account, use its existing sign-in method. Otherwise try again or
              contact support.
            </div>
          )}
          {customer ? (
            <CustomerLogin
              callbackUrl={trackingReturn}
              google={
                !!(
                  process.env.GOOGLE_CLIENT_ID &&
                  process.env.GOOGLE_CLIENT_SECRET
                )
              }
              apple={
                !!(
                  process.env.APPLE_CLIENT_ID && process.env.APPLE_CLIENT_SECRET
                )
              }
              phone={phoneConfigured()}
            />
          ) : (
            <AuthForm mode="login" />
          )}
          <div className="auth-switch">
            <Link href="/forgot-password">Forgot password?</Link>
            {customer && <Link href="/register">Create an account ↗</Link>}
          </div>
          <div className="auth-switch">
            {customer ? (
              <>
                <Link href="/admin/login">Admin login</Link>
                <Link href="/employee/login">Employee login</Link>
              </>
            ) : (
              <Link href="/customer/login">Customer login ↗</Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
