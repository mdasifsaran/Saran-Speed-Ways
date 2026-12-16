import { NextResponse } from "next/server";
import { verifySignature, capturePayment } from "@/lib/payments";
import { apiError, HttpError } from "@/lib/security";
export async function POST(req: Request) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) throw new HttpError(503, "Webhook is not configured");
    const raw = await req.text();
    if (raw.length > 100000) throw new HttpError(413, "Payload too large");
    if (
      !verifySignature(
        raw,
        req.headers.get("x-razorpay-signature") ?? "",
        secret,
      )
    )
      throw new HttpError(400, "Invalid webhook signature");
    const event = JSON.parse(raw);
    if (event.event === "payment.captured")
      await capturePayment(event.payload.payment.entity);
    return NextResponse.json({ received: true });
  } catch (e) {
    return apiError(e);
  }
}
