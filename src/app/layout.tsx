import type { Metadata } from "next";
import {
  Manrope,
  Inter,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageTransition } from "@/components/layout/PageTransition";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { AnalyticsProvider } from "@/components/providers/AnalyticsProvider";
import { sanityFetch } from "@/sanity/lib/fetch";
import { SITE_SETTINGS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanitySiteSettings } from "@/sanity/lib/types";
import { BASE_URL, DEFAULT_OG_IMAGE } from "@/lib/constants";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default:
      "Best Auto Detailing Nairobi | Premium Car Care | Ultra Shine Auto",
    template: "%s | Ultra Shine Auto",
  },
  description:
    "East Africa's premier auto detailing garage. Professional car wrapping, PPF, ceramic coating, paint correction, and custom builds in Nairobi, Kenya. Book today!",
  keywords: [
    "best auto detailing Nairobi",
    "car detailing Kenya",
    "premium auto detailing garage",
    "professional car care Nairobi",
    "car wrapping Nairobi",
    "ceramic coating Kenya",
    "paint protection film Nairobi",
    "custom car builds Nairobi",
    "auto body protection Kenya",
    "Ultra Shine Auto",
  ],
  metadataBase: new URL(BASE_URL),
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    title:
      "Best Auto Detailing Nairobi | Premium Car Care | Ultra Shine Auto",
    description:
      "Professional car wrapping, PPF, ceramic coating, paint correction, and custom builds in Nairobi, Kenya.",
    url: BASE_URL,
    siteName: "Ultra Shine Auto",
    locale: "en_KE",
    type: "website",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Ultra Shine Auto — Premium Auto Detailing in Nairobi, Kenya",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Best Auto Detailing Nairobi | Ultra Shine Auto",
    description:
      "Professional car wrapping, PPF, ceramic coating, paint correction, and custom builds in Nairobi, Kenya.",
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "-CnALgatiDp2OA7UvE8nxnxTXXMKYTvHGB_thT9URwo",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSettings = await sanityFetch<SanitySiteSettings>({
    query: SITE_SETTINGS_QUERY,
    tags: ["siteSettings"],
  });

  const logoUrl = siteSettings?.logo
    ? urlFor(siteSettings.logo).height(48).url()
    : undefined;

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.sanity.io" />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />
      </head>
      <body
        className={`${manrope.variable} ${inter.variable} ${jetbrainsMono.variable} grain-overlay antialiased`}
        suppressHydrationWarning
      >
        <Navbar logoUrl={logoUrl} />
        <PageTransition>{children}</PageTransition>
        <Footer
          phone={siteSettings?.phone}
          email={siteSettings?.email}
          address={siteSettings?.address}
          whatsappNumber={siteSettings?.whatsappNumber}
          businessHours={siteSettings?.businessHours}
          socialLinks={siteSettings?.socialLinks}
          siteDescription={siteSettings?.siteDescription}
        />
        <FloatingWhatsApp
          whatsappNumber={siteSettings?.whatsappNumber}
          whatsappMessage={siteSettings?.whatsappMessage}
        />
        <AnalyticsProvider />
      </body>
    </html>
  );
}
