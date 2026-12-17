/**
 * AUTH ENDPOINTS (/api/auth/*) — sign-in, sign-out and session checks,
 * handled by Better Auth (configured in src/lib/auth.ts). Sign-up is disabled.
 */
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

export const { GET, POST } = toNextJsHandler(auth);
