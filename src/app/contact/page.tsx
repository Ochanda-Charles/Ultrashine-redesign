import type { Metadata } from "next";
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
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact Ultra Shine Auto | Book Your Detailing Service in Nairobi",
  description:
    "Get in touch with Ultra Shine Auto. Contact us via WhatsApp, phone, or email to book your premium auto detailing service in Nairobi, Kenya.",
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
    <ContactClient
      heroLabel={heroLabel}
      heroTitle={heroTitle}
      heroDescription={heroDescription}
      heroImageUrl={contactHeroImageUrl}
      phone={phone}
      email={email}
      address={address}
      whatsappUrl={whatsappUrl}
      businessHours={businessHours}
      instagramUrl={instagramUrl}
      facebookUrl={facebookUrl}
      googleMapsEmbedUrl={siteSettings?.googleMapsUrl}
    />
  );
}
