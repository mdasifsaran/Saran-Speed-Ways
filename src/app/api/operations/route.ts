import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize } from "@/lib/data";
import { apiError, sameOrigin, HttpError } from "@/lib/security";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const body = await req.json();
    if (body.action === "STOCK_MOVEMENT") {
      const u = await authorize("warehouses");
      const d = z
        .object({
          warehouseId: z.string(),
          reference: z.string().min(1),
          quantity: z.coerce
            .number()
            .int()
            .refine((n) => n !== 0),
          description: z.string().min(1),
        })
        .parse(body);
      const result = await db.$transaction(
        async (tx) => {
          const w = await tx.warehouse.findUniqueOrThrow({
            where: { id: d.warehouseId },
          });
          const occupied = w.occupied + d.quantity;
          if (occupied < 0 || occupied > w.capacity)
            throw new HttpError(
              400,
              "Movement exceeds warehouse capacity or available stock",
            );
          await tx.warehouse.update({
            where: { id: w.id },
            data: { occupied },
          });
          const m = await tx.stockMovement.create({ data: d });
          await tx.auditLog.create({
            data: {
              userId: u.id,
              action: "STOCK_MOVEMENT",
              entity: "warehouses",
              entityId: w.id,
            },
          });
          return m;
        },
        { isolationLevel: "Serializable" },
      );
      return NextResponse.json(result);
    }
    if (body.action === "ATTENDANCE") {
      await authorize("drivers");
      const d = z
        .object({
          driverId: z.string(),
          date: z.coerce.date(),
          present: z.boolean(),
        })
        .parse(body);
      const result = await db.driverAttendance.upsert({
        where: { driverId_date: { driverId: d.driverId, date: d.date } },
        create: d,
        update: { present: d.present },
      });
      return NextResponse.json(result);
    }
    if (body.action === "LINK_DRIVER") {
      await authorize("drivers");
      const d = z
        .object({ driverId: z.string(), userId: z.string() })
        .parse(body);
      const u = await db.user.findFirst({
        where: { id: d.userId, role: "DRIVER", active: true },
      });
      if (!u) throw new HttpError(400, "Select an active DRIVER account");
      await db.driver.update({
        where: { id: d.driverId },
        data: { userId: u.id },
      });
      return NextResponse.json({ message: "Driver account linked." });
    }
    throw new HttpError(400, "Unknown operation");
  } catch (e) {
    return apiError(e);
  }
}
