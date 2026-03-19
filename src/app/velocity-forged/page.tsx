import type { Metadata } from "next";
import { VelocityForgedClient } from "./VelocityForgedClient";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_WHEELS_QUERY, SITE_SETTINGS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanityWheelProduct, SanitySiteSettings } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "Velocity Forged Wheels Nairobi | Ultra Shine Auto",
  description:
    "Exclusive distributor of Velocity Forged performance wheels in East Africa. Aerospace-grade aluminum, precision CNC-machined, custom finishes. Available at Ultra Shine Auto, Nairobi.",
};

export default async function VelocityForgedPage() {
  const [wheels, siteSettings] = await Promise.all([
    sanityFetch<SanityWheelProduct[]>({ query: ALL_WHEELS_QUERY, tags: ["wheelProduct"] }),
    sanityFetch<SanitySiteSettings>({ query: SITE_SETTINGS_QUERY, tags: ["siteSettings"] }),
  ]);

  const heroImageUrl = siteSettings?.velocityForgedHeroImage
    ? urlFor(siteSettings.velocityForgedHeroImage).width(1920).height(1080).url()
    : undefined;

  const galleryImageUrls = siteSettings?.velocityGallery?.map((img) =>
    urlFor(img).width(800).height(600).url()
  ) ?? [];

  return <VelocityForgedClient wheels={wheels ?? []} heroImageUrl={heroImageUrl} galleryImageUrls={galleryImageUrls} />;
}
