type SiteEnvironment = Partial<
  Pick<
    NodeJS.ProcessEnv,
    | "NEXTAUTH_URL"
    | "VERCEL"
    | "VERCEL_ENV"
    | "VERCEL_URL"
    | "VERCEL_PROJECT_PRODUCTION_URL"
  >
>;
function httpUrl(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url
      : null;
  } catch {
    return null;
  }
}
function localHost(hostname: string) {
  return (
    ["localhost", "127.0.0.1", "[::1]", "0.0.0.0"].includes(hostname) ||
    hostname.endsWith(".localhost")
  );
}
/** Use trusted deployment configuration, never a request's Host header. */
export function siteUrl(env: SiteEnvironment = process.env) {
  const configured = httpUrl(env.NEXTAUTH_URL);
  if (env.VERCEL === "1" && (!configured || localHost(configured.hostname))) {
    const host =
      env.VERCEL_ENV === "production"
        ? env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL
        : env.VERCEL_URL;
    const deployed = httpUrl(host ? `https://${host}` : undefined);
    if (deployed && !localHost(deployed.hostname)) return deployed.origin;
  }
  return configured?.origin ?? "http://localhost:3000";
}
export function configureAuthOrigin() {
  // NextAuth v4 reads this on each request. Correct copied localhost defaults on Vercel.
  if (process.env.VERCEL === "1") process.env.NEXTAUTH_URL = siteUrl();
}
