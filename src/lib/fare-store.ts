import { db } from "./db";
import {
  defaultFareSettings,
  fareSettingsSchema,
  includeServiceRates,
} from "./fare";

export const FARE_SETTINGS_KEY = "fare-settings-v1";
export async function readFareSettings() {
  const row = await db.systemSetting.findUnique({
    where: { key: FARE_SETTINGS_KEY },
  });
  return row
    ? includeServiceRates(fareSettingsSchema.parse(JSON.parse(row.value)))
    : defaultFareSettings;
}
export async function readFareCatalog() {
  const settings = await readFareSettings();
  const routes = settings.enabled
    ? await db.route.findMany({
        where: {
          status: "ACTIVE",
          distance: { gt: 0, lte: 10000 },
          toll: { gte: 0, lte: 1000000 },
        },
        select: {
          id: true,
          origin: true,
          destination: true,
          distance: true,
          toll: true,
        },
        orderBy: [{ origin: "asc" }, { destination: "asc" }],
      })
    : [];
  return {
    settings: {
      ...settings,
      vehicles: settings.vehicles.filter((v) => v.enabled),
    },
    routes: routes.map((r) => ({
      ...r,
      distance: Math.round(r.distance * 100) / 100,
      toll: Number(r.toll),
    })),
  };
}
