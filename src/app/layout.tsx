import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import "lenis/dist/lenis.css";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: "variable",
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ÉCORCE · Maison de Parfum, Accra",
    template: "%s · ÉCORCE Accra",
  },
  description:
    "Ten extraits de parfum distilled in Accra from wood, resin and skin. Visit the maison in Airport Residential Area or request your selection from our concierge.",
  applicationName: "ÉCORCE Parfums",
  openGraph: {
    title: "ÉCORCE · Maison de Parfum, Accra",
    description: "Ten extraits distilled in Accra from wood, resin and skin.",
    locale: "en_GH",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#e2d7ca",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GH" className={`${cormorant.variable} ${jost.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
