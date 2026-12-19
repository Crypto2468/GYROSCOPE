import { NextResponse, type NextRequest } from "next/server";
import { articleExists, categoryExists } from "@/lib/journal-guard";
import { updateSession } from "@/utils/supabase/proxy";

/**
 * Two jobs:
 *  1. /journal/<slug> and /journal/category/<slug>: answer unknown ones with a real 404
 *     before the page streams (see src/lib/journal-guard.ts).
 *  2. Every /admin request: refreshes the Supabase session and sends
 * visitors who aren't signed in to the login page. This is a convenience gate;
 * the real authorisation happens in the backend, which verifies the token and
 * checks that the user is the owner on every admin API call.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/journal" || pathname.startsWith("/journal/")) return journalGuard(request, pathname);

  const { response, signedIn } = await updateSession(request);

  if (pathname === "/admin/login") return response;
  if (!signedIn) {
    const url = new URL("/admin/login", request.url);
    if (pathname !== "/admin") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return response;
}

async function journalGuard(request: NextRequest, pathname: string) {
  const parts = pathname.split("/").filter(Boolean); // ["journal", "<slug>"] or ["journal", "category", "<slug>"]
  const isCategory = parts[1] === "category" && parts.length === 3;
  const isArticle = parts.length === 2 && parts[1] !== "rss.xml";
  if (!isCategory && !isArticle) return NextResponse.next();
  const exists = isCategory ? await categoryExists(parts[2]) : await articleExists(parts[1]);
  if (exists === false) return NextResponse.rewrite(new URL("/page-not-found", request.url), { status: 404 });
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/journal/:path*"],
};
