export function homeTrackingPath(number?: string) {
  const value = number?.trim().slice(0, 60);
  return (
    "/" +
    (value ? "?" + new URLSearchParams({ tracking: value }) : "") +
    "#shipment-tracking"
  );
}
// Accept only the customer overview and local tracking destinations.
export function trackingReturnPath(value?: string): string | undefined {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  )
    return undefined;
  const url = new URL(value, "https://local.invalid");
  if (url.origin !== "https://local.invalid") return undefined;
  if (
    url.pathname === "/app/dashboard" &&
    /^\/app\/dashboard(?:\?|#|$)/.test(value)
  )
    return "/app/dashboard";
  if (
    url.pathname === "/app/tracking" &&
    /^\/app\/tracking(?:\?|#|$)/.test(value)
  ) {
    const number = url.searchParams.get("tracking")?.trim().slice(0, 60);
    return (
      "/app/tracking" +
      (number ? "?" + new URLSearchParams({ tracking: number }) : "")
    );
  }
  if (url.pathname === "/tracking" && /^\/tracking(?:\?|#|$)/.test(value))
    return homeTrackingPath(url.searchParams.get("number") ?? undefined);
  if (
    url.pathname === "/" &&
    (url.searchParams.has("tracking") || url.hash === "#shipment-tracking")
  )
    return homeTrackingPath(url.searchParams.get("tracking") ?? undefined);
  return undefined;
}
export function loginDestination(role: string, next?: string) {
  if (role === "CUSTOMER") return trackingReturnPath(next) ?? "/app/dashboard";
  return ["SUPER_ADMIN", "ADMIN"].includes(role)
    ? "/admin/dashboard"
    : "/employee/dashboard";
}
export function loginContinuation(next?: string) {
  const safe = trackingReturnPath(next);
  return (
    "/auth/continue" + (safe ? "?" + new URLSearchParams({ next: safe }) : "")
  );
}
