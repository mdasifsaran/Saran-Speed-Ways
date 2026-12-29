import { describe, expect, it } from "vitest";
import {
  calculateFare,
  defaultFareSettings,
  fareRequestSchema,
  fareSettingsSchema,
  includeServiceRates,
} from "../src/lib/fare";
import { services } from "../src/lib/content";
import { can, roles } from "../src/lib/permissions";

describe("fare calculations", () => {
  it("provides all advertised services at the initial transport rate", () => {
    for (const [id, name] of services) {
      expect(
        defaultFareSettings.vehicles.find((v) => v.id === id),
      ).toMatchObject({ name, enabled: true, perKm: 10 });
      expect(calculateFare(defaultFareSettings, id, 100).total).toBe(1000);
    }
  });
  it("adds the service catalogue without replacing existing admin rates", () => {
    const existing = {
      ...defaultFareSettings.vehicles[1],
      perKm: 25,
      enabled: false,
    };
    const updated = includeServiceRates({
      enabled: false,
      taxPercent: 5,
      vehicles: [existing],
    });
    expect(updated.vehicles.find((v) => v.id === existing.id)).toEqual(
      existing,
    );
    expect(updated.enabled).toBe(false);
    expect(updated.taxPercent).toBe(5);
    expect(updated.vehicles).toHaveLength(14);
    expect(updated.serviceCatalogVersion).toBe(1);
    expect(fareSettingsSchema.safeParse(updated).success).toBe(true);
  });
  it("respects removed services after the administrator saves the catalogue", () => {
    const saved = {
      ...defaultFareSettings,
      vehicles: [defaultFareSettings.vehicles[0]],
    };
    expect(includeServiceRates(saved).vehicles).toHaveLength(1);
  });
  it("uses the requested default of ten rupees per kilometre", () => {
    expect(calculateFare(defaultFareSettings, "standard", 100).total).toBe(
      1000,
    );
    expect(calculateFare(defaultFareSettings, "standard", 1).total).toBe(10);
    expect(calculateFare(defaultFareSettings, "standard", 12.55).total).toBe(
      125.5,
    );
  });
  it("uses changed rates and applies the minimum before extras and tax", () => {
    const settings = {
      enabled: true,
      taxPercent: 10,
      vehicles: [
        {
          ...defaultFareSettings.vehicles[0],
          perKm: 20,
          baseFare: 50,
          minimumFare: 300,
          loading: 100,
          unloading: 50,
        },
      ],
    };
    expect(
      calculateFare(settings, "standard", 10, {
        loading: true,
        unloading: true,
        toll: 25,
      }),
    ).toMatchObject({
      distanceCharge: 200,
      baseFare: 50,
      minimumAdjustment: 50,
      loading: 100,
      unloading: 50,
      toll: 25,
      subtotal: 475,
      tax: 47.5,
      total: 522.5,
    });
    expect(calculateFare(settings, "standard", 100).total).toBe(2255);
  });
  it("adds only selected handling charges and sums rounded line items", () => {
    const settings = {
      ...defaultFareSettings,
      taxPercent: 7.5,
      vehicles: [
        {
          ...defaultFareSettings.vehicles[0],
          perKm: 10.33,
          loading: 99,
          unloading: 25,
        },
      ],
    };
    const fare = calculateFare(settings, "standard", 1.23, { unloading: true });
    expect(fare).toMatchObject({
      distanceCharge: 12.71,
      loading: 0,
      unloading: 25,
      subtotal: 37.71,
      tax: 2.83,
      total: 40.54,
    });
  });
  it("replaces standard handling with the combined estimate before tax", () => {
    const settings = {
      ...defaultFareSettings,
      taxPercent: 5,
      vehicles: [
        { ...defaultFareSettings.vehicles[0], loading: 100, unloading: 50 },
      ],
    };
    expect(
      calculateFare(settings, "standard", 10, {
        loading: true,
        unloading: true,
        handlingCharge: 80.25,
        toll: 20,
      }),
    ).toMatchObject({
      loading: 0,
      unloading: 0,
      handlingCharge: 80.25,
      subtotal: 200.25,
      tax: 10.01,
      total: 210.26,
    });
    expect(
      calculateFare(settings, "standard", 10, {
        loading: true,
        unloading: true,
        handlingCharge: 0,
      }).total,
    ).toBe(105);
  });
  it.each([-1, 1000001, 0.001, NaN, Infinity])(
    "rejects invalid custom handling %s",
    (handlingCharge) => {
      expect(
        fareRequestSchema.safeParse({
          vehicleId: "standard",
          distance: 10,
          handlingCharge,
        }).success,
      ).toBe(false);
      expect(() =>
        calculateFare(defaultFareSettings, "standard", 10, { handlingCharge }),
      ).toThrow();
    },
  );
  it.each([0, -1, 10001, NaN, Infinity, 0.001])(
    "rejects invalid distance %s",
    (distance) => {
      expect(() =>
        calculateFare(defaultFareSettings, "standard", distance),
      ).toThrow();
    },
  );
  it("does not return a fare for disabled or unknown services", () => {
    expect(() =>
      calculateFare({ ...defaultFareSettings, enabled: false }, "standard", 5),
    ).toThrow();
    expect(() => calculateFare(defaultFareSettings, "missing", 5)).toThrow();
    expect(() =>
      calculateFare(
        {
          ...defaultFareSettings,
          vehicles: [{ ...defaultFareSettings.vehicles[0], enabled: false }],
        },
        "standard",
        5,
      ),
    ).toThrow();
  });
  it("rejects duplicate vehicles, negative rates, zero rates and excessive taxes", () => {
    expect(
      fareSettingsSchema.safeParse({
        ...defaultFareSettings,
        vehicles: [
          defaultFareSettings.vehicles[0],
          defaultFareSettings.vehicles[0],
        ],
      }).success,
    ).toBe(false);
    for (const perKm of [-1, 0, Infinity])
      expect(
        fareSettingsSchema.safeParse({
          ...defaultFareSettings,
          vehicles: [{ ...defaultFareSettings.vehicles[0], perKm }],
        }).success,
      ).toBe(false);
    expect(
      fareSettingsSchema.safeParse({ ...defaultFareSettings, taxPercent: 101 })
        .success,
    ).toBe(false);
  });
  it("does not accept client prices and requires a distance or route", () => {
    expect(
      fareRequestSchema.parse({
        vehicleId: "standard",
        distance: 5,
        perKm: 1,
        total: 1,
      }),
    ).not.toHaveProperty("perKm");
    expect(fareRequestSchema.safeParse({ vehicleId: "standard" }).success).toBe(
      false,
    );
  });
  it.each(roles)("limits fare administration for %s", (role) => {
    expect(can(role, "fare-settings")).toBe(
      ["SUPER_ADMIN", "ADMIN"].includes(role),
    );
  });
});
