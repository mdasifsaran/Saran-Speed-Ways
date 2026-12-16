import { LoginPage } from "@/components/login-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Customer login" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  return <LoginPage portal="customer" {...await searchParams} />;
}
