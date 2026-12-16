import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Package,
  ArrowUpRight,
  Bell,
  Truck,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { currentUser } from "@/lib/auth";
import { loginDestination } from "@/lib/login-return";
import { db } from "@/lib/db";
import { Tracking } from "@/components/tracking";
import { Logout } from "@/components/forms";

export const dynamic = "force-dynamic";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tracking?: string }>;
}) {
  const user = await currentUser();
  if (!user) redirect("/app");
  if (user.role !== "CUSTOMER") redirect(loginDestination(user.role));
  const { tracking } = await searchParams;
  const [shipments, notifications] = await Promise.all([
    db.shipment.findMany({
      where: { booking: { customerId: user.id } },
      include: { booking: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    db.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);
  return (
    <div className="connect-home">
      <header className="connect-home-header">
        <Link href="/app" className="connect-brand">
          <span className="connect-mark">
            <Truck size={24} />
          </span>
          <span>
            SARAN<small>CONNECT</small>
          </span>
        </Link>
        <Logout mobile />
      </header>
      <section className="connect-greeting">
        <span className="connect-eyebrow">YOUR CUSTOMER SPACE</span>
        <h1>
          Hello, {user.name.split(" ")[0]}
          <span>.</span>
        </h1>
        <p>Every shipment, a little closer.</p>
      </section>
      <section className="connect-tracking-card" id="track">
        <div className="connect-card-heading">
          <div>
            <span className="connect-eyebrow">ON THE MOVE</span>
            <h2>Where’s my shipment?</h2>
          </div>
          <span className="connect-lock">
            <MapPin size={22} />
          </span>
        </div>
        <Tracking initial={tracking?.slice(0, 60)} />
      </section>
      <section className="connect-shipments" id="shipments">
        <div className="connect-section-heading">
          <h2>Your shipments</h2>
          <span>Latest {shipments.length}</span>
        </div>
        {shipments.length ? (
          shipments.map((shipment) => (
            <Link
              key={shipment.id}
              className="connect-shipment"
              href={
                "/app/tracking?" +
                new URLSearchParams({ tracking: shipment.lrNumber }) +
                "#track"
              }
            >
              <span className="connect-package">
                <Package size={22} />
              </span>
              <div>
                <strong>{shipment.lrNumber}</strong>
                <p>
                  {shipment.booking.pickupCity} <span>→</span>{" "}
                  {shipment.booking.deliveryCity}
                </p>
                <span className={"badge " + shipment.booking.status}>
                  {shipment.booking.status.replaceAll("_", " ")}
                </span>
              </div>
              <ArrowUpRight size={19} />
            </Link>
          ))
        ) : (
          <div className="connect-empty">
            <Package size={30} />
            <h3>Your next journey starts here</h3>
            <p>Shipments linked to your account will appear here.</p>
          </div>
        )}
      </section>
      <section id="updates">
        <div className="connect-section-heading">
          <h2>Your updates</h2>
          <Bell size={19} />
        </div>
        {notifications.length ? (
          notifications.map((item) => (
            <article className="connect-update" key={item.id}>
              <span className={item.read ? "update-dot read" : "update-dot"} />
              <div>
                <h3>{item.title}</h3>
                <p>{item.message}</p>
                <time dateTime={item.createdAt.toISOString()}>
                  {item.createdAt.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                  })}
                </time>
              </div>
            </article>
          ))
        ) : (
          <p className="connect-no-updates">
            You’re all caught up. New updates will appear here.
          </p>
        )}
      </section>
      <p className="connect-private">
        <ShieldCheck size={15} /> Only shipments linked to your account are
        shown.
      </p>
      <nav className="connect-bottom-nav" aria-label="Customer navigation">
        <a href="#track">
          <MapPin size={20} />
          Track
        </a>
        <a href="#shipments">
          <Package size={20} />
          Shipments
        </a>
        <a href="#updates">
          <Bell size={20} />
          Updates
        </a>
      </nav>
    </div>
  );
}
