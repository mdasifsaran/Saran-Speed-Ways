import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { currentUser } from "./auth";
import { authorize } from "./data";
import { portalAllowed, portalBase } from "./portal";
import { HttpError } from "./security";
export async function requirePortalUser() {
  const user = await currentUser();
  const h = await headers();
  const native = h.get("user-agent")?.includes("SaranAndroid/");
  if (user?.role === "CUSTOMER")
    redirect(native ? "/app/tracking" : "/#shipment-tracking");
  const portal = h.get("x-portal");
  if (!user)
    redirect(native ? "/app" : portal ? `/${portal}/login` : "/customer/login");
  if (portal && !portalAllowed(user.role, portal))
    redirect(portalBase(user.role));
  return user;
}
export async function authorizePage(resource: string) {
  await requirePortalUser();
  try {
    return await authorize(resource);
  } catch (e) {
    if (e instanceof HttpError && e.status === 403) notFound();
    throw e;
  }
}
