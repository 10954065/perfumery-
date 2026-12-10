import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Anton, Fraunces, Manrope } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import "lenis/dist/lenis.css";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-fraunces",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ÉCORCE — Maison de Parfum, Accra",
    template: "%s — ÉCORCE Accra",
  },
  description:
    "Ten extraits de parfum distilled in Accra from wood, resin and skin. Visit the maison in Airport Residential Area or request your selection from our concierge.",
  applicationName: "ÉCORCE Parfums",
  openGraph: {
    title: "ÉCORCE — Maison de Parfum, Accra",
    description: "Ten extraits distilled in Accra from wood, resin and skin.",
    locale: "en_GH",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f6efe9",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GH" className={`${fraunces.variable} ${manrope.variable} ${anton.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
