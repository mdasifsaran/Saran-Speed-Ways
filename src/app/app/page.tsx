import { currentUser } from "@/lib/auth";
import { loginDestination } from "@/lib/login-return";
import { redirect } from "next/navigation";
import { MobileLogin } from "@/components/mobile-login";

export const dynamic = "force-dynamic";
export default async function Page() {
  const user = await currentUser();
  if (user) redirect(loginDestination(user.role, "/app/dashboard"));
  return <MobileLogin />;
}
