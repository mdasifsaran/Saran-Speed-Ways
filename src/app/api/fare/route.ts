import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { calculateFare, fareRequestSchema } from "@/lib/fare";
import { readFareCatalog, readFareSettings } from "@/lib/fare-store";
import { apiError, HttpError, sameOrigin } from "@/lib/security";

export async function GET() {
  try {
    return NextResponse.json(await readFareCatalog(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return apiError(e);
  }
}
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const input = fareRequestSchema.parse(await req.json());
    const settings = await readFareSettings();
    if (
      !settings.enabled ||
      !settings.vehicles.some((v) => v.id === input.vehicleId && v.enabled)
    )
      throw new HttpError(
        409,
        "This fare is unavailable. Refresh the page or request a quotation.",
      );
    const route = input.routeId
      ? await db.route.findFirst({
          where: { id: input.routeId, status: "ACTIVE" },
          select: {
            origin: true,
            destination: true,
            distance: true,
            toll: true,
          },
        })
      : null;
    if (
      input.routeId &&
      (!route ||
        route.distance <= 0 ||
        route.distance > 10000 ||
        Number(route.toll) < 0 ||
        Number(route.toll) > 1000000)
    )
      throw new HttpError(
        400,
        "This route is unavailable. Enter a distance or choose another route.",
      );
    const estimate = calculateFare(
      settings,
      input.vehicleId,
      route ? Math.round(route.distance * 100) / 100 : input.distance!,
      {
        loading: input.loading,
        unloading: input.unloading,
        handlingCharge: input.handlingCharge,
        toll: route ? Number(route.toll) : 0,
      },
    );
    return NextResponse.json(
      {
        ...estimate,
        route: route ? `${route.origin} → ${route.destination}` : null,
        estimatedAt: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return apiError(e);
  }
}
