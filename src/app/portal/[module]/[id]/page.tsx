import { ResetEmployeePassword } from "@/components/account-credentials";
import { authorizePage } from "@/lib/page-auth";
import { ShareTracking } from "@/components/share-tracking";
import { formOptions } from "@/lib/form-options";
import { QuoteActions } from "@/components/quote-actions";
import { notFound } from "next/navigation";
import { PortalLink as Link } from "@/components/portal-link";
import { db } from "@/lib/db";
import { bookingScope } from "@/lib/data";
import { BookingActions } from "@/components/booking-actions";
import { SimpleForm, BookingForm } from "@/components/forms";
export default async function Page({
  params,
}: {
  params: Promise<{ module: string; id: string }>;
}) {
  const { module, id } = await params,
    u = await authorizePage(module);
  if (module === "employees") {
    const employee = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
        branchId: true,
      },
    });
    if (!employee || employee.role === "CUSTOMER") notFound();
    const canManage =
      employee.id !== u.id &&
      (u.role === "SUPER_ADMIN" ||
        !["ADMIN", "SUPER_ADMIN"].includes(employee.role));
    const options = await formOptions(["role", "branchId"], u);
    if (employee.role === "SUPER_ADMIN" && u.role === "SUPER_ADMIN")
      options.role.unshift({ value: "SUPER_ADMIN", label: "SUPER ADMIN" });
    return (
      <>
        <h1 className="page-title">{employee.name}</h1>
        <p className="muted">{employee.email}</p>
        <div className="card spacer">
          {canManage ? (
            <SimpleForm
              endpoint="/api/users"
              method="PATCH"
              fields={["role", "active", "branchId"]}
              optionalFields={["branchId"]}
              initial={employee}
              options={options}
              submit="Update account access"
            />
          ) : (
            <>
              <strong>
                {employee.role.replaceAll("_", " ")} ·{" "}
                {employee.active ? "Active" : "Inactive"}
              </strong>
              <p className="muted spacer">
                {employee.id === u.id
                  ? "Manage your own password from My profile. Your administrator access cannot be changed here."
                  : "Only a super administrator can manage this account."}
              </p>
            </>
          )}
        </div>
        {canManage && <ResetEmployeePassword id={employee.id} />}
      </>
    );
  }
  if (module === "quotations") {
    const q = await db.quotation.findFirst({
      where: { id, ...(u.role === "CUSTOMER" ? { customerId: u.id } : {}) },
    });
    if (!q) notFound();
    return (
      <>
        <Link href="/portal/quotations" className="muted">
          ← Quotations
        </Link>
        <h1 className="page-title">{q.number}</h1>
        <div className="card">
          <span className="badge">{q.status}</span>
          <h3>
            {q.origin} → {q.destination}
          </h3>
          <p>
            {q.goods} · {q.weight} kg · {q.service}
          </p>
          <p>
            Quoted total:{" "}
            {q.amount ? "₹" + q.amount.toString() : "Awaiting review"}
          </p>
          <QuoteActions
            id={id}
            status={q.status}
            customer={u.role === "CUSTOMER"}
          />
          {q.status === "ACCEPTED" && !q.bookingId && (
            <details className="spacer">
              <summary>
                Convert to booking — enter full shipment details
              </summary>
              <div className="spacer">
                <BookingForm customer={true} quoteId={id} />
              </div>
            </details>
          )}
          {q.bookingId && (
            <Link
              href={"/portal/bookings/" + q.bookingId}
              className="btn spacer"
            >
              View converted booking →
            </Link>
          )}
        </div>
      </>
    );
  }
  if (module === "support") {
    const t = await db.supportTicket.findFirst({
      where: { id, ...(u.role === "CUSTOMER" ? { customerId: u.id } : {}) },
      include: {
        messages: {
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    if (!t) notFound();
    return (
      <>
        <Link href="/portal/support" className="muted">
          ← Support tickets
        </Link>
        <h1 className="page-title">{t.subject}</h1>
        <span className="badge">{t.status}</span>
        <div className="card spacer">
          <p>{t.description}</p>
          {t.messages.map((m) => (
            <div key={m.id} className="notice spacer">
              <strong>{m.user.name}</strong>
              <p>{m.body}</p>
              <small>{m.createdAt.toLocaleString()}</small>
            </div>
          ))}
          <div className="divider" />
          <SimpleForm
            endpoint={"/api/support/" + id}
            fields={["body"]}
            submit="Send reply"
          />
        </div>
      </>
    );
  }
  if (module !== "bookings") notFound();
  const b = await db.booking.findFirst({
    where: { id, ...bookingScope(u) },
    include: {
      shipment: {
        include: {
          tracking: { orderBy: { createdAt: "desc" } },
          delivery: true,
        },
      },
      invoices: true,
    },
  });
  if (!b) notFound();
  const staff = !["CUSTOMER", "DRIVER"].includes(u.role);
  const [vehicles, drivers] = staff
    ? await Promise.all([
        db.vehicle.findMany({
          where: { status: "AVAILABLE" },
          select: { id: true, registration: true },
        }),
        db.driver.findMany({
          where: { status: "AVAILABLE" },
          select: { id: true, name: true },
        }),
      ])
    : [[], []];
  return (
    <>
      <Link href="/portal/bookings" className="muted">
        ← All bookings
      </Link>
      <div className="flex">
        <h1 className="page-title">{b.number}</h1>
        <span className={"badge " + b.status}>
          {b.status.replaceAll("_", " ")}
        </span>
      </div>
      {b.demo && (
        <div className="notice">DEMO RECORD — not a live consignment.</div>
      )}
      <div className="grid two spacer">
        <div className="card">
          <span className="section-label">Pickup</span>
          <h3>
            {b.pickupCity}, {b.pickupState}
          </h3>
          <p>
            {b.pickupAddress} · {b.pickupPin}
          </p>
          <p>
            {b.pickupContact} · {b.pickupPhone}
          </p>
          <p>{b.pickupDate.toLocaleDateString()}</p>
        </div>
        <div className="card">
          <span className="section-label">Delivery</span>
          <h3>
            {b.deliveryCity}, {b.deliveryState}
          </h3>
          <p>
            {b.deliveryAddress} · {b.deliveryPin}
          </p>
          <p>
            {b.deliveryContact} · {b.deliveryPhone}
          </p>
          <p>
            Expected:{" "}
            {b.expectedDelivery?.toLocaleDateString() ?? "To be confirmed"}
          </p>
        </div>
      </div>
      <div className="card spacer">
        <h3>Consignment details</h3>
        <p>
          {b.goods} · {b.packages} packages · {b.weight} kg · {b.service}
        </p>
        <p>Declared value: ₹{b.declaredValue.toString()}</p>
        <p>{b.instructions}</p>
        {b.shipment && (
          <>
            <p>
              LR number: <strong>{b.shipment.lrNumber}</strong>
            </p>
            <div className="button-row">
              <ShareTracking number={b.shipment.lrNumber} />
              <a className="btn secondary small" href={"/api/documents/" + id}>
                Download LR PDF ↓
              </a>
              {b.invoices.length > 0 && (
                <a
                  className="btn secondary small"
                  href={"/api/documents/" + id + "?type=invoice"}
                >
                  Download invoice PDF ↓
                </a>
              )}
              {b.shipment.delivery && (
                <a
                  className="btn secondary small"
                  href={"/api/documents/" + id + "?type=pod"}
                >
                  Download delivery proof ↓
                </a>
              )}
              <Link
                className="btn secondary small"
                href={"/tracking?number=" + b.shipment.lrNumber}
              >
                Track shipment →
              </Link>
            </div>
          </>
        )}
      </div>
      <BookingActions
        id={id}
        status={b.status}
        role={u.role}
        vehicles={vehicles}
        drivers={drivers}
      />
      {b.shipment && (
        <div className="card spacer">
          <h3>Tracking history</h3>
          <div className="timeline">
            {b.shipment.tracking.map((t) => (
              <div key={t.id}>
                <strong>{t.status.replaceAll("_", " ")}</strong>
                <p className="muted">
                  {t.location} · {t.createdAt.toLocaleString()}
                </p>
                <p>{t.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
