import type { Metadata } from "next";
import "./mobile.css";

export const metadata: Metadata = {
  title: "SARAN Connect",
  robots: { index: false, follow: false },
};

export default function MobileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <main className="connect-app">{children}</main>;
}
