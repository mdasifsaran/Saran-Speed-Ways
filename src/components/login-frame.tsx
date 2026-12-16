import Link from "next/link";
import { ArrowLeft, ArrowUpRight, MapPin, Package, ShieldCheck } from "lucide-react";
import styles from "./login-page.module.css";

export type LoginRole = "customer" | "employee" | "admin";
export function LoginFrame({
  children,
  navigation,
  portal,
  native = false,
}: {
  children: React.ReactNode;
  navigation: React.ReactNode;
  portal: LoginRole;
  native?: boolean;
}) {
  const customer = portal === "customer";
  return (
    <div
      className={styles.page}
      data-screen={native ? "connect-login" : "login"}
    >
      <div className={styles.shell}>
        <aside className={styles.story} aria-labelledby="login-story-title">
          <Link
            href={native ? "/app" : "/"}
            className={styles.brand}
            aria-label="Saran Speed Ways"
          >
            <svg viewBox="0 0 110 62" fill="none" aria-hidden="true">
              <path
                d="M32 9h41v35H28l4-35Zm41 12h16l14 16v12H73V21ZM23 47h80v6H23z"
                fill="white"
              />
              <path d="M79 26h8l9 11H79V26Z" fill="#0b3555" />
              <circle
                cx="42"
                cy="50"
                r="8"
                fill="white"
                stroke="#0b3555"
                strokeWidth="3"
              />
              <circle
                cx="89"
                cy="50"
                r="8"
                fill="white"
                stroke="#0b3555"
                strokeWidth="3"
              />
              <circle cx="42" cy="50" r="3" fill="#0b3555" />
              <circle cx="89" cy="50" r="3" fill="#0b3555" />
              <path
                d="m16 15 43-2-7 6H5l11-4ZM9 27l44-3-7 7H0l9-4Zm8 12 30-3-6 6H8l9-3Z"
                fill="#ff8500"
              />
            </svg>
            <span>
              <strong>SARAN SPEED WAYS</strong>
              <small>TRANSPORT &amp; LOGISTICS</small>
            </span>
          </Link>
          <div className={styles.storyIntro}>
            <span className={styles.eyebrow}>
              <i />
              YOUR JOURNEY, CONNECTED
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
          <div
            className={styles.visual}
            role="img"
            aria-label="A red transport truck on the road"
          />
          <div className={styles.storyFooter}>
            <div>
              <MapPin />
              <span>
                From pickup
                <br />
                to arrival.
              </span>
            </div>
            <div>
              <Package />
              <span>
                Shipment
                <br />
                tracking.
              </span>
            </div>
            <div>
              <ShieldCheck />
              <span>
                Reliable &amp;
                <br />
                secure access.
              </span>
            </div>
          </div>
        </aside>
        <section className={styles.panel} aria-labelledby="login-heading">
          <Link href="/" className={styles.backButton}>
            <ArrowLeft size={18} aria-hidden="true" />
            Back to home
          </Link>
          <span className={styles.panelEyebrow}>YOUR SARAN SPACE</span>
          <h1 id="login-heading">Welcome back!</h1>
          <p className={styles.description}>
            {customer
              ? "Sign in and keep your shipments in sight."
              : "Sign in to your team’s operations workspace."}
          </p>
          {navigation}
          <div className={styles.formHeading}>
            <h2>
              {customer
                ? "Customer"
                : portal === "admin"
                  ? "Admin"
                  : "Employee"}{" "}
              Sign In
            </h2>
            <span>Email &amp; password</span>
          </div>
          {children}
          <div className={styles.accountPrompt}>
            <span>
              {customer
                ? "New to Saran Speed Ways?"
                : "Need access to this workspace?"}
            </span>
            <Link href={customer ? "/register" : "/contact"}>
              {customer ? "Create an account" : "Contact your team"}
              <ArrowUpRight size={16} />
            </Link>
          </div>
          <p className={styles.security}>
            <ShieldCheck size={19} />
            Your account. Your workspace. Secure access.
          </p>
        </section>
      </div>
    </div>
  );
}
