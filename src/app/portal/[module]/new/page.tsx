import { AccountForm } from "@/components/account-credentials";
import { authorizePage } from "@/lib/page-auth";
import { formOptions } from "@/lib/form-options";
import { notFound } from "next/navigation";
import { PortalLink as Link } from "@/components/portal-link";
import { resources, type ResourceName } from "@/lib/resources";
import { SimpleForm, BookingForm } from "@/components/forms";
import { MobileBookingForm } from "@/components/mobile-booking-form";
import { nativeAppRequest } from "@/lib/mobile";
export default async function Page({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params,
    u = await authorizePage(module);
  if (["employees", "customers"].includes(module)) {
    await authorizePage("employees");
    return (
      <>
        <Link href={"/portal/" + module} className="muted">
          ← Back to {module === "employees" ? "People and Sharing" : module}
        </Link>
        <h1 className="page-title">
          Create {module === "customers" ? "customer tracking" : "employee"}{" "}
          account
        </h1>
        <div className="card spacer">
          <AccountForm
            customer={module === "customers"}
            options={await formOptions(["role", "branchId"], u)}
          />
        </div>
      </>
    );
  }
  if (module === "bookings") {
    const options = await formOptions(["customerId"], u);
    if (await nativeAppRequest())
      return (
        <div className="card">
          <MobileBookingForm customers={options.customerId ?? []} />
        </div>
      );
    return (
      <>
        <Link href="/portal/bookings" className="muted">
          ← All bookings
        </Link>
        <h1 className="page-title">Book transportation</h1>
        <p className="muted">
          Provide complete pickup, delivery and goods details. The operations
          team will review your request.
        </p>
        <div className="card spacer">
          <BookingForm
            customer={u.role === "CUSTOMER"}
            options={await formOptions(["customerId"], u)}
          />
        </div>
      </>
    );
  }
  let fields: string[] = [];
  if (module === "invoices")
    fields = ["bookingId", "subtotal", "discount", "taxRate", "dueDate"];
  else if (module === "payments")
    fields = ["invoiceId", "amount", "method", "reference"];
  else if (module === "employees")
    fields = ["name", "email", "password", "role", "branchId"];
  else if (module in resources) {
    fields = Object.keys(resources[module as ResourceName].fields);
    if (["support", "quotations"].includes(module) && u.role !== "CUSTOMER")
      fields = ["customerId", ...fields];
  } else notFound();
  return (
    <>
      <Link href={"/portal/" + module} className="muted">
        ← Back to {module === "employees" ? "People and Sharing" : module}
      </Link>
      <h1 className="page-title">
        Add{" "}
        {module === "quotations"
          ? "quotation request"
          : module === "support"
            ? "support ticket"
            : module}
      </h1>
      <div className="card spacer">
        <SimpleForm
          endpoint={"/api/" + module}
          fields={fields}
          optionalFields={module === "employees" ? ["branchId"] : []}
          options={await formOptions(fields, u)}
          submit="Save record"
        />
      </div>
    </>
  );
}
