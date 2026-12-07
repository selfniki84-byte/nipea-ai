import type { Metadata } from "next";
import type React from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = getSiteUrl();

const SITE_DESCRIPTION =
  'Estimate your Canada Express Entry CRS score, check PR eligibility, and explore 2027–2029 immigration pathways. Free calculator and guides for skilled workers, international students, and PNP candidates. Verify official rules on Canada.ca. Not legal or immigration advice.';

export const metadata: Metadata = {
  title: {
    template: '%s | Canada PR Points & Pathways Calculator',
    default: 'Canada PR Points & Pathways Calculator — CRS Score & Express Entry Guide',
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    siteName: 'Canada PR Points & Pathways Calculator',
    title: 'Canada PR Points & Pathways Calculator — CRS Score & Express Entry Guide',
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Canada PR Points & Pathways Calculator — CRS Score & Express Entry Guide',
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
