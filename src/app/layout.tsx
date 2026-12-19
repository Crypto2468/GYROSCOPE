/**
 * ROOT LAYOUT — wraps every page (public site and admin).
 * Sets the fonts, the default page title/description used for SEO and social
 * sharing, the browser theme colour, and the page language (en-GB).
 * EDIT HERE: default site title/description (metadata), fonts.
 */
import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Jost } from "next/font/google";
import "./globals.css";

// Headings: Bodoni Moda, a high-contrast serif (classic luxury look).
const display = Bodoni_Moda({
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  variable: "--font-display-face",
  display: "swap",
});
// Body text, labels and buttons: Jost, a clean geometric sans.
const body = Jost({ subsets: ["latin"], variable: "--font-body-face", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Chris Labrooy | Performance Elite — Personal Training, London",
    template: "%s | Chris Labrooy Performance Elite",
  },
  description:
    "Elite personal training, strength coaching and body transformation with Chris Labrooy. Structured, measured, one-to-one coaching.",
  applicationName: "Chris Labrooy Performance Elite",
  openGraph: {
    type: "website",
    siteName: "Chris Labrooy | Performance Elite",
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
  alternates: {
    types: { "application/rss+xml": "/journal/rss.xml" },
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0908",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        {/* Lets the stylesheet know scripts run, so scroll reveals can start hidden. Without scripts everything simply shows. */}
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
