import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize, records } from "@/lib/data";
import { invoiceAmounts } from "@/lib/validation";
import { apiError, sameOrigin, HttpError } from "@/lib/security";
export async function GET() {
  try {
    return NextResponse.json(
      await records("invoices", await authorize("invoices")),
    );
  } catch (e) {
    return apiError(e);
  }
}
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const u = await authorize("invoices");
    if (u.role === "CUSTOMER") throw new HttpError(403, "Access denied");
    const b = z
      .object({
        bookingId: z.string(),
        subtotal: z.coerce.number().positive(),
        discount: z.coerce.number().min(0),
        taxRate: z.coerce.number().min(0).max(100),
        dueDate: z.coerce.date(),
      })
      .parse(await req.json());
    const booking = await db.booking.findUniqueOrThrow({
      where: { id: b.bookingId },
    });
    const amounts = invoiceAmounts(b.subtotal, b.discount, b.taxRate);
    const invoice = await db.$transaction(async (tx) => {
      const i = await tx.invoice.create({
        data: {
          ...amounts,
          number: "INV-" + crypto.randomUUID().slice(0, 12).toUpperCase(),
          bookingId: b.bookingId,
          customerId: booking.customerId,
          dueDate: b.dueDate,
          interstate: booking.pickupState !== booking.deliveryState,
          items: {
            create: { description: "Freight charges", amount: b.subtotal },
          },
        },
      });
      await tx.auditLog.create({
        data: {
          userId: u.id,
          action: "CREATE",
          entity: "invoices",
          entityId: i.id,
        },
      });
      await tx.notification.create({
        data: {
          userId: booking.customerId,
          title: "Invoice issued",
          message: `${i.number} is available in your portal.`,
        },
      });
      return i;
    });
    return NextResponse.json(invoice, { status: 201 });
  } catch (e) {
    return apiError(e);
  }
}
