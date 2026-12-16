"use client";
import Link, { useLinkStatus } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext } from "react";
const Context = createContext("/portal");
function NavigationHint() {
  const { pending } = useLinkStatus();
  return pending ? (
    <span
      className="navigation-progress"
      role="status"
      aria-label="Opening page"
    />
  ) : null;
}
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
  children,
  onPointerEnter,
  onTouchStart,
  ...props
}: React.ComponentProps<typeof Link>) {
  const base = useContext(Context);
  const pathname = usePathname();
  const router = useRouter();
  const target =
    typeof href === "string" && href.startsWith("/portal")
      ? href.replace(/^\/portal/, base)
      : href;
  const warm = () => {
    if (
      props.prefetch !== false &&
      typeof target === "string" &&
      target.startsWith("/") &&
      !target.startsWith("//")
    )
      router.prefetch(target);
  };
  return (
    <Link
      {...props}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        warm();
      }}
      onTouchStart={(event) => {
        onTouchStart?.(event);
        warm();
      }}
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
    >
      {children}
      <NavigationHint />
    </Link>
  );
}
