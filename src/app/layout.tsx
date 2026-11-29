import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layouts/site-footer";
import { SiteHeader } from "@/components/layouts/site-header";
import { site } from "@/config/site";
import "@/styles/globals.css";

// Raleway is the display face only, at one weight. Body text uses the system
// font, which keeps the transfer small and avoids reflow of running text.
const raleway = localFont({
  src: "../../node_modules/@fontsource/raleway/files/raleway-latin-800-normal.woff2",
  variable: "--font-raleway",
  weight: "800",
  display: "swap",
});

const jetbrains = localFont({
  src: "../../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2",
  variable: "--font-jetbrains",
  weight: "400",
  display: "swap",
  preload: false,
  // The default Arial-based fallback is proportional and rewraps lines on swap.
  // System monospace faces share JetBrains Mono's 0.6em advance width.
  adjustFontFallback: false,
  fallback: ["ui-monospace", "DejaVu Sans Mono", "Menlo", "Consolas", "monospace"],
});

export const metadata: Metadata = {
  metadataBase: new URL(`${site.url}/`),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author }],
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0a0c0f", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${raleway.variable} ${jetbrains.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
