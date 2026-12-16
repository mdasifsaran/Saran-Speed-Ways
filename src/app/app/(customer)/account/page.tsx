import { requireCustomer } from "@/lib/customer-portal";
import { CustomerPage } from "@/components/customer-sections";
import { CustomerAccountForm } from "@/components/customer-account-form";

export const metadata = { title: "Your account" };
export default async function Page() {
  const user = await requireCustomer();
  return (
    <CustomerPage
      title="Your account"
      description="Make it yours. Keep your profile and business details up to date."
    >
      <CustomerAccountForm
        user={{
          name: user.name,
          email: user.email,
          phone: user.phone,
          company: user.company,
          gstin: user.gstin,
        }}
      />
    </CustomerPage>
  );
}
