import { LoginPage } from "@/components/login-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Login" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const { error, callbackUrl } = await searchParams;
  return (
    <LoginPage portal="customer" error={error} callbackUrl={callbackUrl} />
  );
}
