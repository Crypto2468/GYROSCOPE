/**
 * Browser-side Better Auth client (sign in / sign out / change password).
 * Contains no secrets.
 */
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();
