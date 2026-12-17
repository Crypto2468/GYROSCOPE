/**
 * ROOT LAYOUT — wraps every page (public site and admin).
 * Sets the fonts, the default page title/description used for SEO and social
 * sharing, the browser theme colour, and the page language (en-GB).
 * EDIT HERE: default site title/description (metadata), fonts.
 */
import type { Metadata, Viewport } from "next";
import { Big_Shoulders, IBM_Plex_Mono, Inter } from "next/font/google";
import "./globals.css";

const display = Big_Shoulders({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-display-face",
  display: "swap",
});
const body = Inter({ subsets: ["latin"], variable: "--font-body-face", display: "swap" });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-face",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "GYROSCOPE | Premium Personal Training & Body Transformation",
    template: "%s | GYROSCOPE",
  },
  description:
    "Structured training, one-to-one coaching and measured progress. GYROSCOPE is a premium personal training and body transformation studio.",
  applicationName: "GYROSCOPE",
  openGraph: {
    type: "website",
    siteName: "GYROSCOPE",
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
  alternates: {
    types: { "application/rss+xml": "/journal/rss.xml" },
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
