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
import { sanityFetch } from "@/sanity/lib/fetch";
import { SITE_SETTINGS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanitySiteSettings } from "@/sanity/lib/types";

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
      "Ultra Shine Auto | Premium Car Wrapping, Detailing & Ceramic Coating in Nairobi",
    template: "%s | Ultra Shine Auto",
  },
  description:
    "East Africa's premier auto detailing studio. Professional car wrapping, PPF, ceramic coating, paint correction, and custom builds in Nairobi, Kenya.",
  metadataBase: new URL("https://ultrashineauto.co.ke"),
  openGraph: {
    title:
      "Ultra Shine Auto | Premium Car Wrapping, Detailing & Ceramic Coating in Nairobi",
    description:
      "Professional car wrapping, PPF, ceramic coating, paint correction, and custom builds in Nairobi.",
    url: "https://ultrashineauto.co.ke",
    siteName: "Ultra Shine Auto",
    locale: "en_KE",
    type: "website",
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
      </body>
    </html>
  );
}
