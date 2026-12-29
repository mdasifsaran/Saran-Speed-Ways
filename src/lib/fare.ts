import { z } from "zod";
import { services } from "./content";

const money = z.number().finite().min(0).max(1_000_000).multipleOf(0.01);
export const fareVehicleSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9-]{1,80}$/),
  name: z.string().trim().min(1).max(80),
  enabled: z.boolean(),
  perKm: money.positive(),
  baseFare: money,
  minimumFare: money,
  loading: money,
  unloading: money,
});
export const fareSettingsSchema = z
  .object({
    enabled: z.boolean(),
    serviceCatalogVersion: z.literal(1).optional(),
    taxPercent: z.number().finite().min(0).max(100).multipleOf(0.01),
    vehicles: z.array(fareVehicleSchema).min(1).max(30),
  })
  .superRefine((value, ctx) => {
    if (new Set(value.vehicles.map((v) => v.id)).size !== value.vehicles.length)
      ctx.addIssue({ code: "custom", message: "Vehicle IDs must be unique." });
    if (value.enabled && !value.vehicles.some((v) => v.enabled))
      ctx.addIssue({
        code: "custom",
        message: "Enable at least one vehicle rate.",
      });
  });
export type FareSettings = z.infer<typeof fareSettingsSchema>;
export type FareVehicle = z.infer<typeof fareVehicleSchema>;
const serviceRates: FareVehicle[] = services.map(([id, name]) => ({
  id,
  name,
  enabled: true,
  perKm: 10,
  baseFare: 0,
  minimumFare: 0,
  loading: 0,
  unloading: 0,
}));
export const defaultFareSettings: FareSettings = {
  enabled: true,
  serviceCatalogVersion: 1,
  taxPercent: 0,
  vehicles: [
    {
      id: "standard",
      name: "Standard transport",
      enabled: true,
      perKm: 10,
      baseFare: 0,
      minimumFare: 0,
      loading: 0,
      unloading: 0,
    },
    ...serviceRates,
  ],
};
// Existing saved rates retain their prices and availability. After the next
// admin save, the version marker preserves deliberate removals as well.
export function includeServiceRates(settings: FareSettings): FareSettings {
  if (settings.serviceCatalogVersion === 1) return settings;
  const additions = serviceRates.filter(
    (service) =>
      !settings.vehicles.some(
        (v) =>
          v.id === service.id ||
          v.name.toLowerCase() === service.name.toLowerCase(),
      ),
  );
  return {
    ...settings,
    serviceCatalogVersion: 1,
    vehicles: [
      ...settings.vehicles,
      ...additions.slice(0, 30 - settings.vehicles.length),
    ],
  };
}
export const distanceSchema = z
  .number()
  .finite()
  .positive()
  .max(10000)
  .multipleOf(0.01);
export const fareRequestSchema = z
  .object({
    vehicleId: z.string().min(1).max(80),
    routeId: z.string().min(1).max(100).optional(),
    distance: distanceSchema.optional(),
    loading: z.boolean().default(false),
    unloading: z.boolean().default(false),
    handlingCharge: money.optional(),
  })
  .refine((v) => v.routeId || v.distance !== undefined, {
    message: "Choose a route or enter the distance.",
  });
export type FareRoute = {
  id: string;
  origin: string;
  destination: string;
  distance: number;
  toll: number;
};
export type FareCatalog = { settings: FareSettings; routes: FareRoute[] };
export function calculateFare(
  settings: FareSettings,
  vehicleId: string,
  distance: number,
  options: {
    loading?: boolean;
    unloading?: boolean;
    toll?: number;
    handlingCharge?: number;
  } = {},
) {
  const config = fareSettingsSchema.parse(settings);
  const km = distanceSchema.parse(distance);
  const vehicle = config.vehicles.find((v) => v.id === vehicleId && v.enabled);
  if (!config.enabled || !vehicle)
    throw new Error("This fare is currently unavailable.");
  // Calculate in paise, rounding each displayed line before summing it.
  const paise = (n: number) => Math.round(n * 100);
  const base = paise(vehicle.baseFare);
  const distanceCharge = Math.round(km * paise(vehicle.perKm));
  const minimumAdjustment = Math.max(
    0,
    paise(vehicle.minimumFare) - base - distanceCharge,
  );
  const handlingCharge =
    options.handlingCharge === undefined
      ? null
      : paise(money.parse(options.handlingCharge));
  const loading =
    handlingCharge === null && options.loading ? paise(vehicle.loading) : 0;
  const unloading =
    handlingCharge === null && options.unloading ? paise(vehicle.unloading) : 0;
  const toll = paise(money.parse(options.toll ?? 0));
  const subtotal =
    base +
    distanceCharge +
    minimumAdjustment +
    loading +
    unloading +
    (handlingCharge ?? 0) +
    toll;
  const tax = Math.round((subtotal * config.taxPercent) / 100);
  return {
    vehicle: vehicle.name,
    distance: km,
    perKm: vehicle.perKm,
    baseFare: base / 100,
    distanceCharge: distanceCharge / 100,
    minimumFare: vehicle.minimumFare,
    minimumAdjustment: minimumAdjustment / 100,
    loading: loading / 100,
    unloading: unloading / 100,
    handlingCharge: handlingCharge === null ? null : handlingCharge / 100,
    toll: toll / 100,
    subtotal: subtotal / 100,
    taxPercent: config.taxPercent,
    tax: tax / 100,
    total: (subtotal + tax) / 100,
  };
}
export type FareEstimate = ReturnType<typeof calculateFare> & {
  route: string | null;
  estimatedAt: string;
};
export const formatFare = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(value);
