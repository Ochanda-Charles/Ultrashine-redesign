import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import ContactClient from "./ContactClient";
import { sanityFetch } from "@/sanity/lib/fetch";
import { SITE_SETTINGS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanitySiteSettings } from "@/sanity/lib/types";
import {
  PHONE,
  EMAIL,
  ADDRESS,
  WHATSAPP_NUMBER,
  BUSINESS_HOURS,
  INSTAGRAM_URL,
  FACEBOOK_URL,
  DEFAULT_OG_IMAGE,
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact Us | Book Auto Detailing in Nairobi",
  description:
    "Get in touch with Ultra Shine Auto via WhatsApp, phone, or email. Book your premium ceramic coating, PPF, or car wrap service in Nairobi, Kenya today!",
  keywords: [
    "book auto detailing Nairobi",
    "contact Ultra Shine Auto",
    "car detailing quote Nairobi",
    "WhatsApp car detailing Kenya",
    "auto detailing appointment Nairobi",
    "ceramic coating booking Kenya",
    "car wrap quote Nairobi",
    "vehicle detailing consultation",
  ],
  alternates: {
    canonical: "https://ultrashineauto.co.ke/contact",
  },
  openGraph: {
    title: "Contact Ultra Shine Auto | Book Your Service in Nairobi",
    description: "Get in touch to book your premium auto detailing service in Nairobi, Kenya.",
    url: "https://ultrashineauto.co.ke/contact",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Contact Ultra Shine Auto Nairobi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Ultra Shine Auto | Nairobi",
    description: "Book your premium auto detailing service in Nairobi, Kenya via WhatsApp, phone, or email.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function ContactPage() {
  const siteSettings = await sanityFetch<SanitySiteSettings>({
    query: SITE_SETTINGS_QUERY,
    tags: ["siteSettings"],
  });

  const phone = siteSettings?.phone || PHONE;
  const email = siteSettings?.email || EMAIL;
  const address = siteSettings?.address || ADDRESS;
  const whatsappNumber = siteSettings?.whatsappNumber || WHATSAPP_NUMBER;
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;

  const businessHours =
    siteSettings?.businessHours && siteSettings.businessHours.length > 0
      ? siteSettings.businessHours
      : BUSINESS_HOURS.map((h) => ({ day: h.day, time: h.time }));

  const instagramUrl = siteSettings?.socialLinks?.instagram || INSTAGRAM_URL;
  const facebookUrl = siteSettings?.socialLinks?.facebook || FACEBOOK_URL;

  const heroLabel = siteSettings?.contactHeroLabel || "Get In Touch";
  const heroTitle = siteSettings?.contactHeroTitle || "Contact Us";
  const heroDescription =
    siteSettings?.contactHeroDescription ||
    "Ready to transform your vehicle? Reach out to us via WhatsApp for the fastest response, or use any of the channels below.";

  const contactHeroImageUrl = siteSettings?.contactHeroImage
    ? urlFor(siteSettings.contactHeroImage).width(1920).height(1080).url()
    : undefined;

  return (
    <>
    <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Contact", href: "/contact" }]} />
    <Breadcrumbs items={[{ label: "Contact", href: "/contact" }]} />
    <ContactClient
      heroLabel={heroLabel}
      heroTitle={heroTitle}
      heroDescription={heroDescription}
      heroImageUrl={contactHeroImageUrl}
      phone={phone}
      email={email}
      address={address}
      whatsappUrl={whatsappUrl}
      whatsappNumber={whatsappNumber}
      businessHours={businessHours}
      instagramUrl={instagramUrl}
      facebookUrl={facebookUrl}
      googleMapsEmbedUrl={siteSettings?.googleMapsUrl}
    />
    </>
  );
}
