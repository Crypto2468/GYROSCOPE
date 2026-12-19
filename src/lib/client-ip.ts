import "server-only";
import { headers } from "next/headers";

/** Best-effort visitor address, used only as a rate-limit key. */
export async function clientKey() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}
