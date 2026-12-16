import { headers } from "next/headers";

// Presentation only. Authentication and authorization still use currentUser().
export async function nativeAppRequest() {
  return (
    (await headers()).get("user-agent")?.includes("SaranAndroid/") ?? false
  );
}
