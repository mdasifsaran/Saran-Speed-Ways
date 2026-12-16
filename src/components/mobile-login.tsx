"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Truck,
  Package,
  BriefcaseBusiness,
  ShieldCheck,
  ArrowUpRight,
  Route,
  LockKeyhole,
} from "lucide-react";
import { AuthForm } from "./forms";

const roles = [
  {
    id: "customer",
    label: "Customer",
    icon: Package,
    title: "Your shipments.\nOne simple space.",
    description: "Track your deliveries and stay close to every update.",
    tag: "YOUR DELIVERY COMPANION",
  },
  {
    id: "employee",
    label: "Employee",
    icon: BriefcaseBusiness,
    title: "Your workday.\nReady to move.",
    description: "Access your assigned work, shipments and daily operations.",
    tag: "YOUR OPERATIONS COMPANION",
  },
  {
    id: "admin",
    label: "Admin",
    icon: ShieldCheck,
    title: "Your business.\nA clearer view.",
    description: "Manage your team, deliveries and business from one place.",
    tag: "YOUR BUSINESS COMPANION",
  },
] as const;

export function MobileLogin() {
  const [selected, setSelected] = useState(0);
  const role = roles[selected];
  return (
    <div className="connect-login">
      <header className="connect-brand">
        <span className="connect-mark">
          <Truck size={25} />
        </span>
        <span>
          SARAN<small>SPEED WAYS</small>
        </span>
        <span className="connect-edition">CONNECT</span>
      </header>
      <section className="connect-hero">
        <span className="connect-eyebrow">{role.tag}</span>
        <h1>
          {role.title.split("\n").map((line, index) => (
            <span key={line}>
              {line}
              {index === 0 && <br />}
            </span>
          ))}
        </h1>
        <p>{role.description}</p>
        <div className="connect-route-art" aria-hidden="true">
          <span className="route-point">
            <Package size={19} />
          </span>
          <span className="route-dashes" />
          <span className="route-truck">
            <Truck size={33} />
          </span>
          <span className="route-dashes" />
          <span className="route-point destination">
            <Route size={21} />
          </span>
          <span className="route-caption">FROM HERE. TO EVERYWHERE.</span>
        </div>
      </section>
      <section className="connect-login-card" aria-labelledby="signin-title">
        <div className="connect-card-heading">
          <div>
            <span className="connect-eyebrow">LET’S GET YOU IN</span>
            <h2 id="signin-title">Welcome back</h2>
          </div>
          <span className="connect-lock">
            <LockKeyhole size={21} />
          </span>
        </div>
        <div className="connect-roles" aria-label="Choose your login">
          {roles.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        <p className="connect-form-caption">
          Sign in with your {role.label.toLowerCase()} account.
        </p>
        <AuthForm key={role.id} mode="login" callbackUrl="/app/tracking" />
        <div className="connect-login-links">
          {selected === 0 && (
            <Link href="/register">
              Create account <ArrowUpRight size={14} />
            </Link>
          )}
        </div>
        <p className="connect-access-note">
          <ShieldCheck size={14} /> Your account determines your workspace.
        </p>
      </section>
      <footer className="connect-footer">
        SARAN SPEED WAYS <span>•</span> Made for the road ahead.
      </footer>
    </div>
  );
}
