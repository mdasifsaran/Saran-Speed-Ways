import { NextResponse } from "next/server";
import { z } from "zod";
import { BookingStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { authorize, bookingScope } from "@/lib/data";
import { transitions } from "@/lib/permissions";
import { apiError, HttpError, sameOrigin } from "@/lib/security";
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    sameOrigin(req);
    const u = await authorize("bookings"),
      { id } = await params;
    const input = z
      .object({
        status: z.enum(BookingStatus),
        location: z.string().min(1).max(200),
        description: z.string().max(1000).default("Status updated"),
        vehicleId: z.string().optional(),
        driverId: z.string().optional(),
        receiver: z.string().optional(),
        signature: z.string().max(500).optional(),
      })
      .parse(await req.json());
    if (u.role === "CUSTOMER" && input.status !== "CANCELLED")
      throw new HttpError(403, "Only cancellation is permitted");
    if (
      u.role === "DRIVER" &&
      ![
        "PICKED_UP",
        "IN_TRANSIT",
        "AT_ORIGIN_HUB",
        "AT_DESTINATION_HUB",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "FAILED_DELIVERY",
      ].includes(input.status)
    )
      throw new HttpError(403, "Access denied");
    const result = await db.$transaction(
      async (tx) => {
        const b = await tx.booking.findFirst({
          where: {
            id,
            ...bookingScope(u),
            ...(u.role === "DRIVER"
              ? {
                  shipment: {
                    assignments: {
                      some: { driver: { userId: u.id }, active: true },
                    },
                  },
                }
              : {}),
          },
          include: { shipment: true },
        });
        if (!b) throw new HttpError(404, "Booking not found");
        if (u.role === "CUSTOMER" && b.status !== "PENDING")
          throw new HttpError(
            409,
            "Contact support to cancel a confirmed booking",
          );
        if (!transitions[b.status]?.includes(input.status))
          throw new HttpError(409, "This status transition is not allowed");
        const changed = await tx.booking.updateMany({
          where: { id, status: b.status },
          data: { status: input.status },
        });
        if (changed.count !== 1)
          throw new HttpError(409, "Booking changed. Refresh and retry.");
        let shipment = b.shipment;
        if (input.status === "CONFIRMED") {
          shipment = await tx.shipment.create({
            data: {
              bookingId: id,
              lrNumber: "LR-" + crypto.randomUUID().slice(0, 12).toUpperCase(),
            },
          });
        }
        if (input.status === "VEHICLE_ASSIGNED") {
          if (!shipment || !input.vehicleId || !input.driverId)
            throw new HttpError(400, "Select a vehicle and driver");
          const vehicle = await tx.vehicle.updateMany({
              where: {
                id: input.vehicleId,
                status: "AVAILABLE",
                archived: false,
              },
              data: { status: "ASSIGNED" },
            }),
            driver = await tx.driver.updateMany({
              where: {
                id: input.driverId,
                status: "AVAILABLE",
                archived: false,
                licenseExpiry: { gt: new Date() },
              },
              data: { status: "ASSIGNED" },
            });
          if (vehicle.count !== 1 || driver.count !== 1)
            throw new HttpError(
              409,
              "Driver or vehicle is unavailable, or licence has expired",
            );
          await tx.shipmentAssignment.create({
            data: {
              shipmentId: shipment.id,
              vehicleId: input.vehicleId,
              driverId: input.driverId,
            },
          });
        }
        if (input.status === "DELIVERED") {
          if (!shipment || !input.receiver || !input.signature)
            throw new HttpError(400, "Receiver and signed proof are required");
          await tx.delivery.create({
            data: {
              shipmentId: shipment.id,
              receiver: input.receiver,
              deliveredAt: new Date(),
              proof: { create: { signature: input.signature } },
            },
          });
        }
        if (shipment) {
          await tx.shipmentTracking.create({
            data: {
              shipmentId: shipment.id,
              status: input.status,
              location: input.location,
              description: input.description,
              updatedBy: u.id,
            },
          });
          if (["DELIVERED", "CANCELLED"].includes(input.status)) {
            const a = await tx.shipmentAssignment.findMany({
              where: { shipmentId: shipment.id, active: true },
            });
            await tx.vehicle.updateMany({
              where: { id: { in: a.map((x) => x.vehicleId) } },
              data: { status: "AVAILABLE" },
            });
            await tx.driver.updateMany({
              where: { id: { in: a.map((x) => x.driverId) } },
              data: { status: "AVAILABLE" },
            });
            await tx.shipmentAssignment.updateMany({
              where: { shipmentId: shipment.id },
              data: { active: false },
            });
          }
        }
        await tx.notification.create({
          data: {
            userId: b.customerId,
            title: "Shipment update",
            message: `${b.number}: ${input.status.replaceAll("_", " ")}`,
          },
        });
        await tx.auditLog.create({
          data: {
            userId: u.id,
            action: input.status,
            entity: "bookings",
            entityId: id,
          },
        });
        return { status: input.status, lrNumber: shipment?.lrNumber };
      },
      { isolationLevel: "Serializable" },
    );
    return NextResponse.json(result);
  } catch (e) {
    return apiError(e);
  }
}
