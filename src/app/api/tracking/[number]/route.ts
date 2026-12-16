import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiError, HttpError, limit } from "@/lib/security";
import { authorize, bookingScope } from "@/lib/data";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ number: string }> },
) {
  try {
    const user = await authorize("tracking");
    await limit(
      "tracking:" +
        (req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local"),
      100,
    );
    const { number } = await params;
    if (number.length > 60) throw new HttpError(400, "Invalid tracking number");
    const s = await db.shipment.findFirst({
      where: { lrNumber: number.toUpperCase(), booking: bookingScope(user) },
      select: {
        lrNumber: true,
        createdAt: true,
        booking: {
          select: {
            pickupCity: true,
            deliveryCity: true,
            status: true,
            expectedDelivery: true,
            demo: true,
          },
        },
        tracking: {
          orderBy: { createdAt: "asc" },
          select: {
            status: true,
            location: true,
            description: true,
            createdAt: true,
          },
        },
      },
    });
    if (!s)
      throw new HttpError(404, "No shipment found. Check your LR number.");
    return NextResponse.json(
      {
        ...s,
        gps: {
          available: false,
          message: "Live GPS unavailable. Latest recorded events are shown.",
        },
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    const response = apiError(e);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
}
