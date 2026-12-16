import { Prisma } from "@prisma/client";

const reported = new Set<string>();
function report(source: string, code: string) {
  const key = `${source}:${code}`;
  if (reported.has(key)) return;
  reported.add(key);
  // Error messages can contain database connection strings. Log only safe codes.
  console.warn(
    `[public-content] ${source}: ${code}; using built-in public content.`,
  );
}

/** Optional public CMS reads only. Never use this to authorize private operations. */
export async function publicRead<T, F>(
  source: string,
  query: () => Promise<T>,
  fallback: F,
): Promise<T | F> {
  if (!process.env.DATABASE_URL?.trim()) {
    report(source, "DATABASE_URL_MISSING");
    return fallback;
  }
  try {
    return await query();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientInitializationError) {
      report(source, error.errorCode ?? "DATABASE_UNAVAILABLE");
      return fallback;
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      [
        "P1000",
        "P1001",
        "P1002",
        "P1008",
        "P1010",
        "P1011",
        "P1017",
        "P2021",
        "P2022",
        "P2024",
      ].includes(error.code)
    ) {
      report(source, error.code);
      return fallback;
    }
    throw error;
  }
}
