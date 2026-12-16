import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "./auth";
import { loginDestination } from "./login-return";
import { nativeAppRequest } from "./mobile";

export const requireCustomer = cache(async () => {
  const user = await currentUser();
  if (!user) redirect((await nativeAppRequest()) ? "/app" : "/customer/login");
  if (user.role !== "CUSTOMER") redirect(loginDestination(user.role));
  return user;
});

export const customerPageSize = 20;
export function customerPagination(value: string | undefined, total: number) {
  const pages = Math.max(1, Math.ceil(total / customerPageSize));
  const requested = value && /^\d+$/.test(value) ? Number(value) : 1;
  const page = Math.min(
    pages,
    Math.max(1, Number.isSafeInteger(requested) ? requested : 1),
  );
  return { page, pages, skip: (page - 1) * customerPageSize };
}
