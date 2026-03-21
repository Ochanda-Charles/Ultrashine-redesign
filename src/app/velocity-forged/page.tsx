import type { Metadata } from "next";
import { BreadcrumbJsonLd, ProductListJsonLd } from "@/components/seo/JsonLd";
import { VelocityForgedClient } from "./VelocityForgedClient";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_WHEELS_QUERY, SITE_SETTINGS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanityWheelProduct, SanitySiteSettings } from "@/sanity/lib/types";
import { DEFAULT_OG_IMAGE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Forged Wheels Kenya | Velocity Forged Premium Wheels",
  description:
    "Exclusive distributor of Velocity Forged performance wheels in East Africa. Aerospace-grade aluminum, CNC-machined, custom finishes. Shop at Ultra Shine Auto Nairobi!",
  keywords: [
    "forged wheels Kenya",
    "premium car wheels Nairobi",
    "aftermarket wheels East Africa",
    "Velocity Forged wheels",
    "CNC machined wheels Kenya",
    "performance wheels Nairobi",
    "custom car wheels Kenya",
    "aerospace aluminum wheels",
    "bespoke wheels Nairobi",
    "luxury car wheels East Africa",
  ],
  alternates: {
    canonical: "https://ultrashineauto.co.ke/velocity-forged",
  },
  openGraph: {
    title: "Velocity Forged Premium Wheels | Ultra Shine Auto Nairobi",
    description: "Exclusive distributor of Velocity Forged performance wheels in East Africa. Aerospace-grade aluminum, custom finishes.",
    url: "https://ultrashineauto.co.ke/velocity-forged",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Velocity Forged premium wheels at Ultra Shine Auto" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Velocity Forged Wheels | Ultra Shine Auto Nairobi",
    description: "Exclusive distributor of Velocity Forged performance wheels in East Africa.",
    images: [DEFAULT_OG_IMAGE],
  },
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

  // Build JSON-LD product items
  const productJsonLdItems = (wheels ?? []).map((w) => ({
    name: w.model,
    description: w.description,
    image: w.image ? urlFor(w.image).width(600).height(400).url() : undefined,
  }));

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Velocity Forged", href: "/velocity-forged" }]} />
      {productJsonLdItems.length > 0 && <ProductListJsonLd products={productJsonLdItems} />}
      <VelocityForgedClient wheels={wheels ?? []} heroImageUrl={heroImageUrl} galleryImageUrls={galleryImageUrls} />
    </>
  );
}
