import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize } from "@/lib/data";
import { bookingSchema } from "@/lib/validation";
import { apiError, HttpError, sameOrigin } from "@/lib/security";
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    sameOrigin(req);
    const u = await authorize("quotations"),
      { id } = await params,
      body = await req.json();
    const action = z
      .enum(["QUOTE", "ACCEPT", "REJECT", "CONVERT"])
      .parse(body.action);
    const result = await db.$transaction(
      async (tx) => {
        const q = await tx.quotation.findFirst({
          where: { id, ...(u.role === "CUSTOMER" ? { customerId: u.id } : {}) },
        });
        if (!q) throw new HttpError(404, "Quotation not found");
        if (action === "QUOTE") {
          if (u.role === "CUSTOMER") throw new HttpError(403, "Access denied");
          if (!["NEW", "UNDER_REVIEW", "QUOTED"].includes(q.status))
            throw new HttpError(409, "Quotation is no longer editable");
          const amount = z.coerce
            .number()
            .positive()
            .max(100000000)
            .parse(body.amount);
          await tx.quotation.update({
            where: { id },
            data: { amount, status: "QUOTED" },
          });
          await tx.notification.create({
            data: {
              userId: q.customerId,
              title: "Quotation ready",
              message: `${q.number} is ready for review: INR ${amount}`,
            },
          });
        } else if (action === "ACCEPT" || action === "REJECT") {
          if (q.status !== "QUOTED")
            throw new HttpError(
              409,
              "Only quoted requests can be accepted or rejected",
            );
          await tx.quotation.update({
            where: { id },
            data: { status: action === "ACCEPT" ? "ACCEPTED" : "REJECTED" },
          });
        } else {
          if (q.status !== "ACCEPTED" || q.bookingId)
            throw new HttpError(
              409,
              "Quotation must be accepted and not already converted",
            );
          const data = bookingSchema.parse(body.booking);
          const b = await tx.booking.create({
            data: {
              ...data,
              customerId: q.customerId,
              number: "SSW-" + crypto.randomUUID().slice(0, 12).toUpperCase(),
            },
          });
          await tx.quotation.update({
            where: { id },
            data: { bookingId: b.id },
          });
        }
        await tx.auditLog.create({
          data: { userId: u.id, action, entity: "quotations", entityId: id },
        });
        return { message: "Quotation updated" };
      },
      { isolationLevel: "Serializable" },
    );
    return NextResponse.json(result);
  } catch (e) {
    return apiError(e);
  }
}
