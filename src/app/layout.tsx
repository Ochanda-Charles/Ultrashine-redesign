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
    default: "Ultrashine Auto | East Africa's Premier Auto Detailing Studio",
    template: "%s | Ultrashine Auto",
  },
  description:
    "Professional auto detailing, paint protection, ceramic coating, and custom builds. Transforming vehicles to showroom perfection since 2018.",
  metadataBase: new URL("https://ultrashineauto.co.ke"),
  openGraph: {
    title: "Ultrashine Auto | East Africa's Premier Auto Detailing Studio",
    description:
      "Professional auto detailing, paint protection, ceramic coating, and custom builds.",
    url: "https://ultrashineauto.co.ke",
    siteName: "Ultrashine Auto",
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
      </body>
    </html>
  );
}
