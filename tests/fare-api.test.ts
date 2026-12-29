import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultFareSettings } from "../src/lib/fare";
const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  findMany: vi.fn(),
  upsert: vi.fn(),
  audit: vi.fn(),
  authorize: vi.fn(),
}));
vi.mock("../src/lib/db", () => {
  const tx = {
    systemSetting: { findUnique: mocks.findUnique, upsert: mocks.upsert },
    route: { findFirst: mocks.findFirst, findMany: mocks.findMany },
    auditLog: { create: mocks.audit },
  };
  return {
    db: { ...tx, $transaction: (fn: (client: typeof tx) => unknown) => fn(tx) },
  };
});
vi.mock("../src/lib/data", () => ({ authorize: mocks.authorize }));
import { POST } from "../src/app/api/fare/route";
import { PUT } from "../src/app/api/fare-settings/route";
import { HttpError } from "../src/lib/security";
const request = (body: unknown, method = "POST") =>
  new Request("http://localhost:3000/api/fare", {
    method,
    headers: {
      origin: "http://localhost:3000",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NEXTAUTH_URL", "http://localhost:3000");
  mocks.findUnique.mockResolvedValue(null);
  mocks.authorize.mockResolvedValue({ id: "admin-id" });
  mocks.upsert.mockResolvedValue({ id: "setting-id" });
});
afterEach(() => vi.unstubAllEnvs());
describe("fare API", () => {
  it("reads new admin prices for every estimate and ignores supplied totals", async () => {
    let res = await POST(
      request({ vehicleId: "standard", distance: 100, perKm: 1, total: 1 }),
    );
    expect((await res.json()).total).toBe(1000);
    mocks.findUnique.mockResolvedValue({
      value: JSON.stringify({
        ...defaultFareSettings,
        vehicles: [{ ...defaultFareSettings.vehicles[0], perKm: 12 }],
      }),
    });
    res = await POST(request({ vehicleId: "standard", distance: 100 }));
    expect((await res.json()).total).toBe(1200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
  it("uses the saved route distance and toll instead of client values", async () => {
    mocks.findFirst.mockResolvedValue({
      origin: "A",
      destination: "B",
      distance: 120,
      toll: 70,
    });
    const res = await POST(
      request({
        vehicleId: "standard",
        routeId: "route-id",
        distance: 1,
        toll: 0,
      }),
    );
    expect(await res.json()).toMatchObject({
      distance: 120,
      toll: 70,
      total: 1270,
      route: "A → B",
    });
  });
  it("includes a validated customer handling estimate while preserving the server transport rate", async () => {
    const response = await POST(
      request({
        vehicleId: "standard",
        distance: 100,
        handlingCharge: 125.5,
        perKm: 1,
        total: 1,
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      distanceCharge: 1000,
      handlingCharge: 125.5,
      total: 1125.5,
    });
    expect(
      (
        await POST(
          request({ vehicleId: "standard", distance: 100, handlingCharge: -1 }),
        )
      ).status,
    ).toBe(400);
  });
  it("rejects missing routes, invalid distances and disabled calculation", async () => {
    mocks.findFirst.mockResolvedValue(null);
    expect(
      (await POST(request({ vehicleId: "standard", routeId: "missing" })))
        .status,
    ).toBe(400);
    expect(
      (await POST(request({ vehicleId: "standard", distance: -1 }))).status,
    ).toBe(400);
    mocks.findUnique.mockResolvedValue({
      value: JSON.stringify({ ...defaultFareSettings, enabled: false }),
    });
    expect(
      (await POST(request({ vehicleId: "standard", distance: 20 }))).status,
    ).toBe(409);
  });
  it("authorizes and persists settings with an audit record", async () => {
    expect((await PUT(request(defaultFareSettings, "PUT"))).status).toBe(200);
    expect(mocks.authorize).toHaveBeenCalledWith("fare-settings");
    expect(mocks.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: { value: JSON.stringify(defaultFareSettings) },
      }),
    );
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: "admin-id",
          entity: "fare-settings",
        }),
      }),
    );
  });
  it("does not write for unauthorized users or invalid prices", async () => {
    mocks.authorize.mockRejectedValueOnce(new HttpError(403, "Access denied"));
    expect((await PUT(request(defaultFareSettings, "PUT"))).status).toBe(403);
    expect(
      (await PUT(request({ ...defaultFareSettings, taxPercent: -1 }, "PUT")))
        .status,
    ).toBe(400);
    expect(mocks.upsert).not.toHaveBeenCalled();
  });
});
