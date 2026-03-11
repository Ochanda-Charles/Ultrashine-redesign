import type { Metadata } from "next";
import {
  Playfair_Display,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageTransition } from "@/components/layout/PageTransition";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${playfairDisplay.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <Navbar />
        <PageTransition>{children}</PageTransition>
        <Footer />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
