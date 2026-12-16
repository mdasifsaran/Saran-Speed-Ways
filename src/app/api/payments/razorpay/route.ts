import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize } from "@/lib/data";
import { razorpay, verifySignature, capturePayment } from "@/lib/payments";
import { sameOrigin, apiError, HttpError } from "@/lib/security";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const u = await authorize("invoices");
    const body = await req.json();
    if (body.paymentId) {
      const d = z
        .object({
          paymentId: z.string().regex(/^pay_[a-zA-Z0-9]+$/),
          orderId: z.string().regex(/^order_[a-zA-Z0-9]+$/),
          signature: z.string(),
        })
        .parse(body);
      if (!process.env.RAZORPAY_KEY_SECRET)
        throw new HttpError(503, "Razorpay is not configured");
      if (
        !verifySignature(
          d.orderId + "|" + d.paymentId,
          d.signature,
          process.env.RAZORPAY_KEY_SECRET,
        )
      )
        throw new HttpError(400, "Invalid payment signature");
      const payment = await razorpay("payments/" + d.paymentId);
      if (payment.order_id !== d.orderId)
        throw new HttpError(400, "Payment order mismatch");
      const order = await razorpay("orders/" + d.orderId);
      const i = await db.invoice.findFirst({
        where: {
          id: order.notes?.invoiceId,
          ...(u.role === "CUSTOMER" ? { customerId: u.id } : {}),
        },
      });
      if (!i) throw new HttpError(404, "Invoice not found");
      return NextResponse.json(await capturePayment(payment));
    }
    const { invoiceId } = z.object({ invoiceId: z.string() }).parse(body);
    const invoice = await db.invoice.findFirst({
      where: {
        id: invoiceId,
        ...(u.role === "CUSTOMER" ? { customerId: u.id } : {}),
      },
    });
    if (!invoice) throw new HttpError(404, "Invoice not found");
    const amount = invoice.total.sub(invoice.paid).mul(100).toNumber();
    if (amount <= 0) throw new HttpError(400, "Invoice is already settled");
    const order = await razorpay("orders", {
      amount,
      currency: "INR",
      receipt: invoice.id,
      notes: { invoiceId },
    });
    return NextResponse.json({
      orderId: order.id,
      amount,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (e) {
    return apiError(e);
  }
}
