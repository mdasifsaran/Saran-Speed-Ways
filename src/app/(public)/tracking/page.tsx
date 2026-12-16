import { currentUser } from "@/lib/auth";
import { homeTrackingPath } from "@/lib/login-return";
import { redirect } from "next/navigation";
export const metadata = {
  title: "Track your shipment",
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ number?: string }>;
}) {
  const { number } = await searchParams;
  const destination = homeTrackingPath(
    typeof number === "string" ? number : undefined,
  );
  if (!(await currentUser()))
    redirect("/login?" + new URLSearchParams({ callbackUrl: destination }));
  redirect(destination);
}
