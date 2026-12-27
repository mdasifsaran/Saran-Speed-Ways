import { authorizePage } from "@/lib/page-auth";
import { PortalLink as Link } from "@/components/portal-link";
import { formOptions } from "@/lib/form-options";
import { requirePortalUser } from "@/lib/page-auth";
import { records } from "@/lib/data";
import { resources, type ResourceName } from "@/lib/resources";
import { Dashboard } from "@/components/dashboard";
import { RecordTable } from "@/components/record-table";
import { roles, can } from "@/lib/permissions";
import { SimpleForm } from "@/components/forms";
import { FareSettingsForm } from "@/components/fare-settings";
import { readFareSettings } from "@/lib/fare-store";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>;
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { module } = await params,
    user = await requirePortalUser();
  if (module === "dashboard") return <Dashboard user={user} />;
  if (module === "fare-settings") {
    await authorizePage("fare-settings");
    return (
      <>
        <div className="page-intro">
          <span className="section-label">Pricing controls</span>
          <h1 className="page-title">Fare settings</h1>
          <p className="muted">
            Set kilometre rates and extra charges. Saved changes apply to new
            estimates immediately; existing quotations remain unchanged.
          </p>
        </div>
        <FareSettingsForm initial={await readFareSettings()} />
      </>
    );
  }
  if (module === "profile")
    return (
      <>
        <h1 className="page-title">My profile</h1>
        <div className="card">
          <SimpleForm
            endpoint="/api/profile"
            method="PATCH"
            fields={["name", "phone", "company", "gstin"]}
            initial={user}
          />
          <div className="divider" />
          <h3>Change password</h3>
          <SimpleForm
            endpoint="/api/profile"
            method="PATCH"
            fields={["currentPassword", "newPassword"]}
            submit="Update password"
          />
        </div>
      </>
    );
  if (module === "roles") {
    await authorizePage("roles");
    return (
      <>
        <h1 className="page-title">Roles & permissions</h1>
        <div className="grid two">
          {roles.map((r) => (
            <div className="card" key={r}>
              <h3>{r.replaceAll("_", " ")}</h3>
              <p className="muted">
                {r === "CUSTOMER"
                  ? "Own bookings, invoices, addresses and support"
                  : r === "DRIVER"
                    ? "Assigned shipments and delivery updates"
                    : Object.keys(resources)
                        .filter((k) => can(r, k))
                        .join(", ") || "No module permissions"}
              </p>
            </div>
          ))}
        </div>
      </>
    );
  }
  if (module === "settings") {
    await authorizePage("settings");
    return (
      <>
        <h1 className="page-title">Integration settings</h1>
        <p className="muted">
          Credentials are configured through server environment variables.
          Secrets are never displayed in this portal.
        </p>
        <div className="grid three spacer">
          {[
            "Razorpay",
            "Google Maps & Directions",
            "GPS provider",
            "S3 / Cloudinary storage",
            "Email",
            "SMS",
            "WhatsApp",
          ].map((n) => (
            <div className="card" key={n}>
              <span className="badge PENDING">SETUP REQUIRED</span>
              <h3>{n}</h3>
              <p>
                Provider configuration and end-to-end verification required. See
                the deployment guide.
              </p>
            </div>
          ))}
        </div>
      </>
    );
  }
  if (module === "reports") {
    await authorizePage("reports");
    return (
      <>
        <h1 className="page-title">Reports & exports</h1>
        <p className="muted">
          Download permission-scoped operational data. CSV files can be opened
          in Excel.
        </p>
        <div className="grid three spacer">
          {[
            "bookings",
            "shipments",
            "invoices",
            "payments",
            "expenses",
            "vehicles",
            "drivers",
            "customers",
          ]
            .filter((x) => can(user.role, x))
            .map((x) => (
              <div className="card" key={x}>
                <h3>{x.charAt(0).toUpperCase() + x.slice(1)}</h3>
                <form action="/api/reports">
                  <input type="hidden" name="resource" value={x} />
                  <label className="field">
                    From
                    <input type="date" name="from" />
                  </label>
                  <label className="field spacer">
                    To
                    <input type="date" name="to" />
                  </label>
                  <button className="btn secondary spacer">
                    Download CSV ↓
                  </button>
                </form>
              </div>
            ))}
        </div>
      </>
    );
  }
  const actor = await authorizePage(module),
    q = await searchParams,
    page = Math.max(1, Number(q.page) || 1),
    data = await records(module, actor, page, q.q);
  const title =
    module === "employees"
      ? "People and Sharing"
      : (resources[module as ResourceName]?.title ??
        module.replaceAll("-", " "));
  const allowCreate =
    (module in resources ||
      ["bookings", "invoices", "payments", "employees"].includes(module) ||
      (module === "customers" && can(user.role, "employees"))) &&
    !(user.role === "DRIVER") &&
    !(user.role === "CUSTOMER" && ["invoices", "payments"].includes(module));
  return (
    <>
      <div className="page-intro flex">
        <div>
          <span className="section-label">Operations workspace</span>
          <h1 style={{ textTransform: "capitalize" }}>{title}</h1>
          <p className="muted">
            {data.total} records · Page {page}
          </p>
        </div>
        {allowCreate && (
          <Link className="btn" href={"/portal/" + module + "/new"}>
            {module === "employees"
              ? "+ Add person"
              : "+ Add " + (module === "bookings" ? "booking" : "record")}
          </Link>
        )}
      </div>
      {module === "employees" && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2>Your team, with the right access</h2>
          <p className="muted">
            Add a person, choose their role and generate login credentials
            automatically. Copy or share the invitation with them. Open a person
            to change access, deactivate their account or generate a replacement
            password.
          </p>
          <p className="muted">
            Passwords are shown only when generated. Team members can change
            them in My profile.
          </p>
        </div>
      )}
      {["bookings", "shipments"].includes(module) && (
        <form className="flex" style={{ maxWidth: 500, marginBottom: 24 }}>
          <input
            name="q"
            defaultValue={q.q}
            placeholder="Search booking reference or city"
            aria-label="Search bookings"
          />
          <button className="btn secondary">Search</button>
        </form>
      )}
      {module === "notifications" && (
        <div className="spacer" style={{ marginBottom: 20 }}>
          <SimpleForm
            endpoint="/api/notifications/read"
            fields={[]}
            submit="Mark all as read"
          />
        </div>
      )}
      {module === "warehouses" && (
        <details className="card" style={{ marginBottom: 20 }}>
          <summary>Receive or dispatch stock</summary>
          <div className="spacer">
            <p className="muted">
              Enter positive quantity to receive stock; negative quantity to
              dispatch it.
            </p>
            <SimpleForm
              endpoint="/api/operations"
              fields={["warehouseId", "reference", "quantity", "description"]}
              initial={{ action: "STOCK_MOVEMENT" }}
              options={await formOptions(["warehouseId"], user)}
              submit="Record stock movement"
            />
          </div>
        </details>
      )}
      {module === "drivers" && (
        <div className="grid two" style={{ marginBottom: 20 }}>
          <details className="card">
            <summary>Connect a driver login</summary>
            <div className="spacer">
              <SimpleForm
                endpoint="/api/operations"
                fields={["driverId", "userId"]}
                initial={{ action: "LINK_DRIVER" }}
                options={await formOptions(["driverId", "userId"], user)}
                submit="Link driver account"
              />
            </div>
          </details>
          <details className="card">
            <summary>Record driver attendance</summary>
            <div className="spacer">
              <SimpleForm
                endpoint="/api/operations"
                fields={["driverId", "date", "present"]}
                initial={{ action: "ATTENDANCE", present: true }}
                options={await formOptions(["driverId"], user)}
                submit="Save attendance"
              />
            </div>
          </details>
        </div>
      )}
      <RecordTable
        items={data.items as unknown as Record<string, unknown>[]}
        module={module}
        editable={!["CUSTOMER", "DRIVER", "BRANCH_MANAGER"].includes(user.role)}
      />
      <div className="button-row">
        {page > 1 && (
          <Link
            className="btn secondary small"
            href={`?page=${page - 1}&q=${encodeURIComponent(q.q ?? "")}`}
          >
            ← Previous
          </Link>
        )}
        {page * 20 < data.total && (
          <Link
            className="btn secondary small"
            href={`?page=${page + 1}&q=${encodeURIComponent(q.q ?? "")}`}
          >
            Next →
          </Link>
        )}
      </div>
    </>
  );
}
