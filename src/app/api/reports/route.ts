import { db } from "@/lib/db";
import { authorize, records } from "@/lib/data";
import { apiError, HttpError } from "@/lib/security";
function cell(v: unknown) {
  let s =
    v instanceof Date ? v.toISOString() : v === null ? "" : String(v ?? "");
  if (/^[=+@\-\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
export async function GET(req: Request) {
  try {
    const url = new URL(req.url),
      resource = url.searchParams.get("resource") ?? "bookings";
    await authorize("reports");
    const u = await authorize(resource),
      from = url.searchParams.get("from"),
      to = url.searchParams.get("to");
    if (
      (from && !/^\d{4}-\d{2}-\d{2}$/.test(from)) ||
      (to && !/^\d{4}-\d{2}-\d{2}$/.test(to))
    )
      throw new HttpError(400, "Invalid date filter");
    const all: Record<string, unknown>[] = [];
    for (let page = 1; page <= 500; page++) {
      const data = await records(resource, u, page);
      all.push(...(data.items as unknown as Record<string, unknown>[]));
      if (page * 20 >= data.total) break;
    }
    const rows = all.filter((x) => {
      const day = new Date(x.createdAt as string).toISOString().slice(0, 10);
      return (!from || day >= from) && (!to || day <= to);
    });
    const cols = rows.length
      ? Object.keys(rows[0]).filter(
          (x) =>
            ![
              "shipment",
              "passwordHash",
              "licenseNumber",
              "emergencyContact",
            ].includes(x),
        )
      : ["No records"];
    await db.auditLog.create({
      data: {
        userId: u.id,
        action: "EXPORT_CSV",
        entity: resource,
        entityId: "report",
      },
    });
    return new Response(
      "\ufeff" +
        [
          cols.map(cell).join(","),
          ...rows.map((r) => cols.map((k) => cell(r[k])).join(",")),
        ].join("\r\n"),
      {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${resource}.csv"`,
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (e) {
    return apiError(e);
  }
}
