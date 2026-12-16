import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize, records } from "@/lib/data";
import { apiError, sameOrigin, HttpError } from "@/lib/security";
export async function GET() {
  try {
    return NextResponse.json(
      await records("payments", await authorize("payments")),
    );
  } catch (e) {
    return apiError(e);
  }
}
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const u = await authorize("payments");
    if (u.role === "CUSTOMER") throw new HttpError(403, "Access denied");
    const d = z
      .object({
        invoiceId: z.string(),
        amount: z.coerce.number().positive().multipleOf(0.01),
        method: z.enum(["BANK_TRANSFER", "CASH", "CREDIT"]),
        reference: z.string().min(3),
      })
      .parse(await req.json());
    const p = await db.$transaction(
      async (tx) => {
        const i = await tx.invoice.findUniqueOrThrow({
          where: { id: d.invoiceId },
        });
        const paid = i.paid.add(d.amount);
        if (paid.greaterThan(i.total))
          throw new HttpError(400, "Payment exceeds outstanding balance");
        const payment = await tx.payment.create({ data: d });
        await tx.invoice.update({
          where: { id: i.id },
          data: {
            paid,
            status: paid.equals(i.total) ? "PAID" : "PARTIALLY_PAID",
          },
        });
        await tx.auditLog.create({
          data: {
            userId: u.id,
            action: "RECORD_PAYMENT",
            entity: "invoices",
            entityId: i.id,
          },
        });
        await tx.notification.create({
          data: {
            userId: i.customerId,
            title: "Payment received",
            message: `Payment recorded for ${i.number}.`,
          },
        });
        return payment;
      },
      { isolationLevel: "Serializable" },
    );
    return NextResponse.json(p, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
