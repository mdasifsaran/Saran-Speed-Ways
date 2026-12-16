import { LoginPage } from "@/components/login-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Employee login" };
export default function Page() {
  return <LoginPage portal="employee" />;
}
