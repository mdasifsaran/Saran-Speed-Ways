import { nativeAppRequest } from "@/lib/mobile";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Package,
  BriefcaseBusiness,
  ShieldCheck,
  MapPin,
  Headphones,
  LockKeyhole,
} from "lucide-react";
import { TruckScene } from "./truck-scene";
import { CustomerLogin } from "./customer-login";
import { AuthForm } from "./forms";
import { phoneConfigured } from "@/lib/phone-auth";
import { trackingReturnPath } from "@/lib/login-return";
import styles from "./login-page.module.css";

const portals = [
  { id: "customer", label: "Customer", icon: Package },
  { id: "employee", label: "Employee", icon: BriefcaseBusiness },
  { id: "admin", label: "Admin", icon: ShieldCheck },
] as const;

export async function LoginPage({
  portal = "customer",
  error,
  callbackUrl,
}: {
  portal?: "customer" | "admin" | "employee";
  error?: string;
  callbackUrl?: string;
}) {
  if (await nativeAppRequest()) redirect("/app");
  const customer = portal === "customer";
  const trackingReturn = trackingReturnPath(callbackUrl);
  const title = customer
    ? "Welcome back."
    : portal === "admin"
      ? "Your command centre."
      : "Ready for the day?";
  return (
    <div className={styles.page}>
      <div className={styles.topbar}>
        <Link href="/">
          <ArrowLeft size={15} /> Back to home
        </Link>
        <Link href="/contact">
          <Headphones size={15} /> Need a hand?
        </Link>
      </div>
      <div className={styles.shell}>
        <aside className={styles.story} aria-labelledby="login-story-title">
          <div className={styles.storyIntro}>
            <span className={styles.eyebrow}>
              <span /> YOUR JOURNEY, CONNECTED
            </span>
            <h2 id="login-story-title">
              Less chasing.
              <br />
              <span>More moving.</span>
            </h2>
            <p>
              A little more clarity. A lot less effort.
              <br />
              Your logistics, all in one place.
            </p>
          </div>
          <div className={styles.visual}>
            <TruckScene />
          </div>
          <div className={styles.storyFooter}>
            <span className={styles.featureIcon}>
              <MapPin size={21} />
            </span>
            <div>
              <strong>From pickup to arrival.</strong>
              <p>Stay close to every step of the journey.</p>
            </div>
            <ArrowUpRight size={22} aria-hidden="true" />
          </div>
        </aside>
        <section className={styles.panel} aria-labelledby="login-heading">
          <div className={styles.panelTop}>
            <span className={styles.panelEyebrow}>YOUR SARAN SPACE</span>
            <span className={styles.lock}>
              <LockKeyhole size={17} />
            </span>
          </div>
          <h1 id="login-heading">{title}</h1>
          <p className={styles.description}>
            {customer
              ? "Sign in and keep your shipments in sight."
              : "Sign in to the workspace assigned to your account."}
          </p>
          <nav className={styles.portals} aria-label="Choose your login">
            {portals.map(({ id, label, icon: Icon }) => (
              <Link
                key={id}
                href={`/${id}/login${trackingReturn && id === "customer" ? "?" + new URLSearchParams({ callbackUrl: trackingReturn }) : ""}`}
                aria-current={portal === id ? "page" : undefined}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
          <div className={styles.formHeading}>
            <h2>
              {customer
                ? "Customer"
                : portal === "admin"
                  ? "Admin"
                  : "Employee"}{" "}
              sign in
            </h2>
            <span>Email & password</span>
          </div>
          {error && (
            <div className="notice" role="alert">
              Sign-in could not be completed. Use your existing sign-in method
              or contact support.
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
          <div className={styles.accountPrompt}>
            {customer ? (
              <>
                <span>New to Saran Speed Ways?</span>
                <Link href="/register">
                  Create an account <ArrowUpRight size={14} />
                </Link>
              </>
            ) : (
              <>
                <span>Need access to this workspace?</span>
                <Link href="/contact">
                  Contact your team <ArrowUpRight size={14} />
                </Link>
              </>
            )}
          </div>
          <p className={styles.security}>
            <ShieldCheck size={14} /> Your account. Your workspace. Secure
            access.
          </p>
        </section>
      </div>
      <p className={styles.bottomNote}>
        SARAN SPEED WAYS <span>·</span> Made for the road ahead.
      </p>
    </div>
  );
}
