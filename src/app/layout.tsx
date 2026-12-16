import { siteUrl } from "@/lib/site-url";
import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "SARAN SPEED WAYS | Transportation & Logistics",
    template: "%s | SARAN SPEED WAYS",
  },
  description:
    "Plan, book and track your business transportation with SARAN SPEED WAYS.",
  openGraph: { type: "website", siteName: "SARAN SPEED WAYS" },
  twitter: { card: "summary_large_image" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
