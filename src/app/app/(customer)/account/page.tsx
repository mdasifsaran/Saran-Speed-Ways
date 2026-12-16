import { requireCustomer } from "@/lib/customer-portal";
import { CustomerPage, CustomerAccount } from "@/components/customer-sections";

export const metadata = { title: "Your account" };
export default async function Page() {
  const user = await requireCustomer();
  return (
    <CustomerPage
      title="Your account"
      description="Your customer profile and contact information."
    >
      <CustomerAccount user={user} />
    </CustomerPage>
  );
}
