export function portalBase(role: string) {
  return role === "CUSTOMER"
    ? "/"
    : ["SUPER_ADMIN", "ADMIN"].includes(role)
      ? "/admin"
      : "/employee";
}
export function portalAllowed(role: string, portal: string) {
  return role !== "CUSTOMER" && portalBase(role) === "/" + portal;
}
