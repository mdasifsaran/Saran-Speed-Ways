"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext } from "react";
const Context = createContext("/portal");
export function PortalProvider({
  base,
  children,
}: {
  base: string;
  children: React.ReactNode;
}) {
  return <Context.Provider value={base}>{children}</Context.Provider>;
}
export function PortalLink({
  href,
  ...props
}: React.ComponentProps<typeof Link>) {
  const base = useContext(Context);
  const pathname = usePathname();
  const target =
    typeof href === "string" && href.startsWith("/portal")
      ? href.replace(/^\/portal/, base)
      : href;
  return (
    <Link
      {...props}
      aria-current={
        typeof target === "string" &&
        (pathname === target || pathname === target.replace(base, "/portal"))
          ? "page"
          : undefined
      }
      href={
        typeof href === "string" && href.startsWith("/portal")
          ? href.replace(/^\/portal/, base)
          : href
      }
    />
  );
}
