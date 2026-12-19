import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * Supabase Auth client for Server Components and server actions. Used only for
 * the owner's sign-in / sign-out and to read the session; all blog data goes
 * through the backend API (src/lib/api.ts).
 */
export async function createClient() {
  // Session handling reads the clock. Mark this as request-time work BEFORE reading
  // cookies or building the client, so it is never part of a prerender.
  await io();
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies can't be set.
          // Safe to ignore: the proxy refreshes the session on every admin request.
        }
      },
    },
  });
}
