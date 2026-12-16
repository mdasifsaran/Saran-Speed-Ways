import { afterEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@prisma/client";
import { publicRead } from "../src/lib/public-content";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
describe("public website during database setup or downtime", () => {
  it("renders built-in content without querying an unconfigured database", async () => {
    vi.stubEnv("DATABASE_URL", "");
    const query = vi.fn();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await publicRead("missing-db", query, null)).toBeNull();
    expect(query).not.toHaveBeenCalled();
  });
  it("uses published content when the database is available", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://configured");
    expect(
      await publicRead(
        "home",
        async () => ({ title: "Published title" }),
        null,
      ),
    ).toEqual({ title: "Published title" });
  });
  it("falls back for an unreachable database without logging connection secrets", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://configured");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(
      await publicRead(
        "unreachable",
        async () => {
          throw new Prisma.PrismaClientInitializationError(
            "postgresql://private-user:private-password@host",
            "6.19.3",
            "P1001",
          );
        },
        [],
      ),
    ).toEqual([]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("P1001"));
    expect(JSON.stringify(warn.mock.calls)).not.toContain("private-password");
  });
  it("keeps the public site readable before migrations have created CMS tables", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://configured");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(
      await publicRead(
        "no-tables",
        async () => {
          throw new Prisma.PrismaClientKnownRequestError("missing table", {
            code: "P2021",
            clientVersion: "6.19.3",
          });
        },
        [],
      ),
    ).toEqual([]);
  });
  it("does not hide programming or unexpected database errors", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://configured");
    await expect(
      publicRead(
        "bug",
        async () => {
          throw new TypeError("coding error");
        },
        null,
      ),
    ).rejects.toThrow("coding error");
    await expect(
      publicRead(
        "unexpected",
        async () => {
          throw new Prisma.PrismaClientKnownRequestError("unexpected", {
            code: "P2002",
            clientVersion: "6.19.3",
          });
        },
        null,
      ),
    ).rejects.toThrow("unexpected");
  });
});
