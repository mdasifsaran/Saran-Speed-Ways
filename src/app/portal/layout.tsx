import { headers } from "next/headers";
import { portalBase, portalAllowed } from "@/lib/portal";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { PortalLayout } from "@/components/portal-layout";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Operations portal",
  robots: { index: false, follow: false },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  const h = await headers();
  const native = h.get("user-agent")?.includes("SaranAndroid/");
  if (user?.role === "CUSTOMER")
    redirect(native ? "/app/tracking" : "/#shipment-tracking");
  const portal = h.get("x-portal");
  if (!user)
    redirect(native ? "/app" : portal ? `/${portal}/login` : "/customer/login");
  const legacy = h.get("x-legacy-path");
  if (legacy) redirect(legacy.replace(/^\/portal/, portalBase(user.role)));
  if (portal && !portalAllowed(user.role, portal))
    redirect(portalBase(user.role));
  return <PortalLayout user={user}>{children}</PortalLayout>;
}
