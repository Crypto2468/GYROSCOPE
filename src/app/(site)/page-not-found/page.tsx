/**
 * Target of the proxy's 404 rewrite for unknown journal URLs (src/proxy.ts).
 * notFound() runs while this page is prerendered, so the response keeps a real
 * 404 status and shows the site's own not-found page.
 */
import { notFound } from "next/navigation";

export const metadata = { robots: { index: false } };

export default function PageNotFound() {
  notFound();
}
