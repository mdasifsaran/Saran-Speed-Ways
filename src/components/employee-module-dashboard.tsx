import { ArrowRight, Bell, BriefcaseBusiness, UserRound } from "lucide-react";
import { PortalLink as Link } from "./portal-link";
import styles from "./admin-dashboard.module.css";

export function EmployeeModuleDashboard({
  name,
  counts,
}: {
  name: string;
  counts: { module: string; total: number }[];
}) {
  return (
    <div className={styles.dashboard}>
      <section className={styles.hero}>
        <div className={styles.heroImage} aria-hidden="true" />
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>YOUR WORKDAY, CONNECTED</span>
          <h1>
            Welcome back, <span>{name.split(" ")[0]}.</span>
          </h1>
          <p>Your assigned operations. One clear workspace.</p>
        </div>
        <Link className={styles.newBooking} href="/portal/notifications">
          <Bell size={18} />
          Your updates
        </Link>
      </section>
      <div className={styles.dashboardBody}>
        <div className={styles.metrics}>
          {counts.map(({ module, total }, index) => (
            <Link
              key={module}
              href={`/portal/${module}`}
              className={styles.metric}
              data-tone={["orange", "blue", "green", "red"][index % 4]}
            >
              <div className={styles.metricHeading}>
                <span className={styles.metricIcon}>
                  <BriefcaseBusiness size={23} />
                </span>
                <h2 style={{ textTransform: "capitalize" }}>{module}</h2>
              </div>
              <strong className={styles.metricValue}>
                {total.toLocaleString("en-IN")}
              </strong>
              <p>View and manage records →</p>
            </Link>
          ))}
        </div>
        <div className={styles.actions}>
          <Link className={styles.actionCard} href="/portal/profile">
            <span className={styles.actionIcon}>
              <UserRound />
            </span>
            <div>
              <h2>Your Profile</h2>
              <p>Manage your account details and password.</p>
            </div>
            <ArrowRight className={styles.actionArrow} size={18} />
          </Link>
          <Link className={styles.actionCard} href="/portal/notifications">
            <span className={styles.actionIcon}>
              <Bell />
            </span>
            <div>
              <h2>Notifications</h2>
              <p>Keep up with the latest updates for your account.</p>
            </div>
            <ArrowRight className={styles.actionArrow} size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
