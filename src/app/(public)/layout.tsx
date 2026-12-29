import { Header, Footer } from "@/components/public-layout";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { nativeAppRequest } from "@/lib/mobile";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (await nativeAppRequest()) return <main>{children}</main>;
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
