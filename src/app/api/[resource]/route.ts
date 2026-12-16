import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize, records, delegate } from "@/lib/data";
import { resources, type ResourceName } from "@/lib/resources";
import { bookingSchema } from "@/lib/validation";
import { apiError, sameOrigin, HttpError } from "@/lib/security";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ resource: string }> },
) {
  try {
    const { resource } = await params,
      u = await authorize(resource),
      url = new URL(req.url);
    return NextResponse.json(
      await records(
        resource,
        u,
        Math.max(1, Number(url.searchParams.get("page")) || 1),
        url.searchParams.get("q") ?? "",
      ),
    );
  } catch (e) {
    return apiError(e);
  }
}
export async function POST(
  req: Request,
  { params }: { params: Promise<{ resource: string }> },
) {
  try {
    sameOrigin(req);
    const { resource } = await params,
      u = await authorize(resource),
      body = await req.json();
    if (resource === "bookings") {
      if (u.role === "DRIVER") throw new HttpError(403, "Access denied");
      const data = bookingSchema.parse(body);
      const customerId =
        u.role === "CUSTOMER" ? u.id : z.string().parse(body.customerId);
      const customer = await db.user.findFirst({
        where: { id: customerId, role: "CUSTOMER", active: true },
      });
      if (!customer) throw new HttpError(400, "Select an active customer");
      const result = await db.$transaction(async (tx) => {
        const b = await tx.booking.create({
          data: {
            ...data,
            customerId,
            branchId: u.branchId,
            number: "SSW-" + crypto.randomUUID().slice(0, 12).toUpperCase(),
          },
        });
        await tx.notification.create({
          data: {
            userId: customerId,
            title: "Booking received",
            message: `Your booking ${b.number} is awaiting confirmation.`,
          },
        });
        await tx.auditLog.create({
          data: {
            userId: u.id,
            action: "CREATE",
            entity: resource,
            entityId: b.id,
          },
        });
        return b;
      });
      return NextResponse.json(result, { status: 201 });
    }
    if (!(resource in resources))
      throw new HttpError(405, "Action unavailable");
    const r = resource as ResourceName;
    const data: Record<string, unknown> = z
      .object(resources[r].fields)
      .parse(body);
    if (resource === "addresses") data.userId = u.id;
    if (["quotations", "support"].includes(resource)) {
      data.customerId =
        u.role === "CUSTOMER" ? u.id : z.string().parse(body.customerId);
      if (resource === "quotations")
        data.number = "Q-" + crypto.randomUUID().slice(0, 12).toUpperCase();
    }
    const result = await delegate(r).create({ data });
    await db.auditLog.create({
      data: {
        userId: u.id,
        action: "CREATE",
        entity: resource,
        entityId: String(result.id),
      },
    });
    return NextResponse.json(result, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
