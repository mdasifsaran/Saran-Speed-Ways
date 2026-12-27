import { NextResponse } from "next/server";
import { authorize } from "@/lib/data";
import { db } from "@/lib/db";
import { fareSettingsSchema } from "@/lib/fare";
import { FARE_SETTINGS_KEY } from "@/lib/fare-store";
import { apiError, sameOrigin } from "@/lib/security";

export async function PUT(req: Request) {
  try {
    sameOrigin(req);
    const user = await authorize("fare-settings");
    const settings = fareSettingsSchema.parse(await req.json());
    await db.$transaction(async (tx) => {
      const row = await tx.systemSetting.upsert({
        where: { key: FARE_SETTINGS_KEY },
        create: { key: FARE_SETTINGS_KEY, value: JSON.stringify(settings) },
        update: { value: JSON.stringify(settings) },
      });
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: "UPDATE",
          entity: "fare-settings",
          entityId: row.id,
        },
      });
    });
    return NextResponse.json({
      message: "Fare settings saved. New estimates will use these rates.",
    });
  } catch (e) {
    return apiError(e);
  }
}
