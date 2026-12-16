export const roles = [
  "SUPER_ADMIN",
  "ADMIN",
  "BRANCH_MANAGER",
  "OPERATIONS_MANAGER",
  "BOOKING_EXECUTIVE",
  "ACCOUNTANT",
  "FLEET_MANAGER",
  "DRIVER",
  "CUSTOMER",
  "SUPPORT_AGENT",
] as const;
const grants: Record<string, string[]> = {
  BRANCH_MANAGER: ["bookings", "shipments", "customers", "reports"],
  OPERATIONS_MANAGER: [
    "bookings",
    "shipments",
    "deliveries",
    "routes",
    "warehouses",
    "branches",
  ],
  BOOKING_EXECUTIVE: ["bookings", "quotations", "customers"],
  ACCOUNTANT: ["invoices", "payments", "expenses", "reports"],
  FLEET_MANAGER: ["vehicles", "drivers", "maintenance", "routes"],
  SUPPORT_AGENT: ["support", "contact"],
};
export function can(role: string, resource: string) {
  return (
    role === "SUPER_ADMIN" ||
    (role === "ADMIN" && !["settings", "roles"].includes(resource)) ||
    (grants[role] ?? []).includes(resource)
  );
}
export const transitions: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["VEHICLE_ASSIGNED", "CANCELLED", "ON_HOLD"],
  VEHICLE_ASSIGNED: ["PICKUP_SCHEDULED", "PICKED_UP", "ON_HOLD"],
  PICKUP_SCHEDULED: ["PICKED_UP", "ON_HOLD"],
  PICKED_UP: ["AT_ORIGIN_HUB", "IN_TRANSIT"],
  AT_ORIGIN_HUB: ["IN_TRANSIT"],
  IN_TRANSIT: ["AT_DESTINATION_HUB", "OUT_FOR_DELIVERY", "ON_HOLD"],
  AT_DESTINATION_HUB: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED", "FAILED_DELIVERY"],
  FAILED_DELIVERY: ["OUT_FOR_DELIVERY", "ON_HOLD"],
  ON_HOLD: ["CONFIRMED", "IN_TRANSIT", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};
