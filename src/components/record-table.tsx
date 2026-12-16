import { PortalLink as Link } from "@/components/portal-link";
import { resources } from "@/lib/resources";
import { Package } from "lucide-react";
import styles from "./native-shell.module.css";
function format(value: unknown) {
  if (value === null || value === undefined) return "—";
  if (value instanceof Date) return value.toLocaleDateString("en-IN");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object")
    return "toFixed" in value ? String(value) : "—";
  return String(value);
}
export function RecordTable({
  items,
  module,
  editable = false,
}: {
  items: Record<string, unknown>[];
  module: string;
  editable?: boolean;
}) {
  if (!items.length)
    return (
      <div className="card empty">
        <Package size={38} />
        <h3>No records yet</h3>
        <p>New records will appear here as your team starts working.</p>
      </div>
    );
  const omitted = [
    "passwordHash",
    "body",
    "signature",
    "instructions",
    "customerId",
    "branchId",
    "userId",
    "shipment",
    "updatedAt",
    "licenseNumber",
    "emergencyContact",
  ];
  const cols = Object.keys(items[0])
    .filter((k) => !omitted.includes(k) && k !== "id")
    .slice(0, 7);
  const hrefFor = (row: Record<string, unknown>) =>
    ["bookings", "shipments", "support", "quotations", "employees"].includes(
      module,
    )
      ? "/portal/" +
        (module === "shipments" ? "bookings" : module) +
        "/" +
        row.id
      : editable && module in resources
        ? "/portal/" + module + "/" + row.id + "/edit"
        : undefined;
  return (
    <div className="table-wrap" data-records-list="true">
      <div className={styles.recordList}>
        {items.map((row) => (
          <article className={styles.recordCard} key={String(row.id)}>
            <header>
              <span>
                <Package size={20} />
              </span>
              <strong>
                {format(
                  row.number ??
                    row.name ??
                    row.lrNumber ??
                    row.title ??
                    "Record",
                )}
              </strong>
              {!!row.status && (
                <span className={"badge " + row.status}>
                  {format(row.status).replaceAll("_", " ")}
                </span>
              )}
            </header>
            <dl>
              {cols
                .filter(
                  (key) =>
                    !["number", "name", "lrNumber", "title", "status"].includes(
                      key,
                    ),
                )
                .map((key) => (
                  <div key={key}>
                    <dt>{key.replace(/([A-Z])/g, " $1")}</dt>
                    <dd>{format(row[key])}</dd>
                  </div>
                ))}
            </dl>
            {hrefFor(row) && <Link href={hrefFor(row)!}>View details →</Link>}
          </article>
        ))}
      </div>
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{c.replace(/([A-Z])/g, " $1")}</th>
            ))}
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={String(row.id)}>
              {cols.map((c) => (
                <td key={c}>
                  {c === "status" ? (
                    <span className={"badge " + row[c]}>
                      {format(row[c]).replaceAll("_", " ")}
                    </span>
                  ) : (
                    format(row[c])
                  )}
                </td>
              ))}
              <td>
                {[
                  "bookings",
                  "shipments",
                  "support",
                  "quotations",
                  "employees",
                ].includes(module) ? (
                  <Link
                    href={
                      "/portal/" +
                      (module === "shipments" ? "bookings" : module) +
                      "/" +
                      row.id
                    }
                  >
                    View →
                  </Link>
                ) : editable && module in resources ? (
                  <Link href={"/portal/" + module + "/" + row.id + "/edit"}>
                    Edit →
                  </Link>
                ) : (
                  <span className="muted" title={String(row.id)}>
                    {String(row.id).slice(-8)}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
