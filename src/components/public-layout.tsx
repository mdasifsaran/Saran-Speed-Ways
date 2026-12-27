import Link from "next/link";
import { publicRead } from "@/lib/public-content";
import { currentUser } from "@/lib/auth";
import { loginDestination } from "@/lib/login-return";
import { Logout } from "./forms";
import {
  Truck,
  Menu,
  ArrowUpRight,
  ChevronDown,
  UserRound,
} from "lucide-react";
import { services } from "@/lib/content";
import { PublicNavLink } from "./public-nav-link";
export function Logo({ branded = false }: { branded?: boolean }) {
  return (
    <Link
      className={`logo${branded ? " brand-wordmark" : ""}`}
      href="/"
      aria-label="Saran Speed Ways home"
    >
      {branded ? (
        <svg
          className="brand-truck"
          viewBox="0 0 110 62"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M32 9h41v35H28l4-35Zm41 12h16l14 16v12H73V21Z"
            fill="#073675"
          />
          <path d="M79 26h8l9 11H79V26Z" fill="#eef7ff" />
          <path d="M23 47h80v6H23z" fill="#073675" />
          <circle
            cx="42"
            cy="50"
            r="8"
            fill="#073675"
            stroke="#fff"
            strokeWidth="2"
          />
          <circle
            cx="89"
            cy="50"
            r="8"
            fill="#073675"
            stroke="#fff"
            strokeWidth="2"
          />
          <circle cx="42" cy="50" r="3" fill="#fff" />
          <circle cx="89" cy="50" r="3" fill="#fff" />
          <path
            d="m16 15 43-2-7 6H5l11-4ZM9 27l44-3-7 7H0l9-4Zm8 12 30-3-6 6H8l9-3Z"
            fill="#ff7900"
          />
        </svg>
      ) : (
        <span className="logo-icon">
          <Truck size={25} />
        </span>
      )}
      <span>
        <span className="brand-name">SARAN SPEED WAYS</span>
        <small>TRANSPORT & LOGISTICS</small>
      </span>
    </Link>
  );
}
export async function Header() {
  const user = await publicRead("public-session", currentUser, null);
  const accountHref = user ? loginDestination(user.role) : "/login";
  const accountLabel = !user
    ? "Login"
    : user.role === "CUSTOMER"
      ? "Track shipment"
      : "Dashboard";
  return (
    <>
      <div className="topline">
        <div className="container">
          <span>Reliable journeys. Lasting partnerships.</span>
          <span className="optional">
            Transportation · Freight · Supply chain
          </span>
        </div>
      </div>
      <header className={`header${user ? " header-authenticated" : ""}`}>
        <div className="container header-inner">
          <Logo branded />
          <nav className="nav" aria-label="Main navigation">
            <PublicNavLink href="/" className="home-nav-link">
              Home
            </PublicNavLink>
            <PublicNavLink href="/about">About Us</PublicNavLink>
            <details className="services-menu">
              <summary>
                Services <ChevronDown size={15} aria-hidden="true" />
              </summary>
              <div>
                <PublicNavLink href="/services" className="all-services-nav">
                  Explore all services <ArrowUpRight size={14} />
                </PublicNavLink>
                {services.map((s) => (
                  <PublicNavLink key={s[0]} href={"/services/" + s[0]}>
                    {s[1]}
                  </PublicNavLink>
                ))}
              </div>
            </details>
            <PublicNavLink className="optional" href="/fleet">
              Our Fleet
            </PublicNavLink>
            <PublicNavLink className="optional" href="/network">
              Network
            </PublicNavLink>
            <PublicNavLink href="/contact">Contact</PublicNavLink>
            <PublicNavLink href={accountHref} className="header-login">
              <UserRound size={19} aria-hidden="true" /> {accountLabel}
            </PublicNavLink>
            {user && <Logout />}
            <PublicNavLink href="/#estimate-fare" className="btn small">
              Estimate Fare <ArrowUpRight size={15} />
            </PublicNavLink>
          </nav>
          <details className="mobile-menu">
            <summary aria-label="Open navigation">
              <Menu />
            </summary>
            <nav aria-label="Mobile navigation">
              {[
                ["/", "Home"],
                ["/about", "About us"],
                ["/services", "Services"],
                ["/fleet", "Our fleet"],
                ["/network", "Our network"],
                ["/contact", "Contact"],
                ["/tracking", "Track shipment"],
                ["/contact#enquiry", "Enquiry"],
                ["/#estimate-fare", "Estimate Fare"],
                ["/booking", "Book now"],
                [accountHref, accountLabel],
              ].map(([p, t]) => (
                <PublicNavLink href={p} key={p}>
                  {t}
                </PublicNavLink>
              ))}
              {user && <Logout />}
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}
export { Footer } from "./site-footer";
