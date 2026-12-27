import { siteUrl } from "./site-url";

// The business's public domains must work even if a hosting provider still
// has NEXTAUTH_URL set to an older Vercel deployment or localhost.
const publicOrigins = [
  "https://saranspeedways.in",
  "https://www.saranspeedways.in",
];

function originOf(value: string) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash
      ? url.origin
      : null;
  } catch {
    return null;
  }
}
export function isAllowedOrigin(
  req: Request,
  env: NodeJS.ProcessEnv = process.env,
) {
  const raw = req.headers.get("origin");
  const origin = raw ? originOf(raw) : null;
  if (!origin) return false;
  const allowed = new Set([...publicOrigins, siteUrl(env)]);
  // Additional production aliases come from deployment configuration, never Host headers.
  if (env.VERCEL === "1") {
    for (const host of [env.VERCEL_URL, env.VERCEL_PROJECT_PRODUCTION_URL]) {
      const value = host ? originOf(`https://${host}`) : null;
      if (value) allowed.add(value);
    }
  }
  for (const entry of (env.ALLOWED_ORIGINS ?? "").split(",")) {
    const value = originOf(entry.trim());
    if (value) allowed.add(value);
  }
  if (allowed.has(origin)) return true;
  // Allow the actual local/LAN development address, including alternate ports.
  if (env.NODE_ENV === "development" && env.VERCEL !== "1") {
    const requestUrl = new URL(req.url);
    const browserUrl = new URL(origin);
    const host = browserUrl.hostname;
    const local =
      ["localhost", "127.0.0.1", "[::1]"].includes(host) ||
      /^10\.\d+\.\d+\.\d+$/.test(host) ||
      /^192\.168\.\d+\.\d+$/.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/.test(host);
    // Next's dev server may normalize req.url to localhost even when the
    // browser reached it through 127.0.0.1 or a LAN address. In development
    // only, match the browser's local origin to the actual Host header.
    return (
      local &&
      browserUrl.host === (req.headers.get("host") ?? requestUrl.host) &&
      browserUrl.protocol === requestUrl.protocol
    );
  }
  return false;
}
