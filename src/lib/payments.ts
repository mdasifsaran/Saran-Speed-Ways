import { createHmac, timingSafeEqual } from "node:crypto";
import { HttpError } from "./security";
import { db } from "./db";
export function verifySignature(
  payload: string,
  signature: string,
  secret: string,
) {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  return timingSafeEqual(
    Buffer.from(
      createHmac("sha256", secret).update(payload).digest("hex"),
      "hex",
    ),
    Buffer.from(signature, "hex"),
  );
}
export async function razorpay(path: string, data?: unknown) {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)
    throw new HttpError(
      503,
      "Razorpay is not configured. Online payment is unavailable.",
    );
  const response = await fetch("https://api.razorpay.com/v1/" + path, {
    method: data ? "POST" : "GET",
    headers: {
      Authorization:
        "Basic " +
        Buffer.from(
          process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET,
        ).toString("base64"),
      "Content-Type": "application/json",
    },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok)
    throw new HttpError(502, "Payment provider could not complete the request");
  return response.json();
}
export async function capturePayment(payment: {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
}) {
  if (payment.status !== "captured" || payment.currency !== "INR")
    throw new HttpError(400, "Payment is not captured in INR");
  const order = await razorpay(
    "orders/" + encodeURIComponent(payment.order_id),
  );
  const invoiceId = order.notes?.invoiceId;
  if (!invoiceId || order.amount !== payment.amount)
    throw new HttpError(400, "Payment order mismatch");
  return db.$transaction(
    async (tx) => {
      const existing = await tx.payment.findUnique({
        where: { reference: payment.id },
      });
      if (existing) return existing;
      const i = await tx.invoice.findUniqueOrThrow({
        where: { id: invoiceId },
      });
      const paid = i.paid.add(payment.amount / 100);
      if (paid.greaterThan(i.total))
        throw new HttpError(409, "Payment requires manual reconciliation");
      const result = await tx.payment.create({
        data: {
          invoiceId,
          amount: payment.amount / 100,
          method: "RAZORPAY",
          reference: payment.id,
          transactions: {
            create: { providerId: payment.id, status: "CAPTURED" },
          },
        },
      });
      await tx.invoice.update({
        where: { id: invoiceId },
        data: {
          paid,
          status: paid.equals(i.total) ? "PAID" : "PARTIALLY_PAID",
        },
      });
      await tx.notification.create({
        data: {
          userId: i.customerId,
          title: "Payment received",
          message: `Payment received for ${i.number}`,
        },
      });
      return result;
    },
    { isolationLevel: "Serializable" },
  );
}
