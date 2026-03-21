import type { Metadata } from "next";
import { BreadcrumbJsonLd, ImageGalleryJsonLd } from "@/components/seo/JsonLd";
import { GalleryClient } from "./GalleryClient";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_GALLERY_QUERY, ALL_TESTIMONIALS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanityGalleryItem, SanityTestimonial } from "@/sanity/lib/types";
import { DEFAULT_OG_IMAGE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Car Detailing Results Nairobi | Before & After Gallery",
  description:
    "Browse stunning before-and-after photos of car wraps, ceramic coatings, PPF installations & custom builds at Ultra Shine Auto Nairobi. See the difference!",
  keywords: [
    "car detailing results Nairobi",
    "before and after detailing Kenya",
    "ceramic coating results",
    "car wrap gallery Nairobi",
    "PPF installation photos",
    "paint correction before after",
    "auto detailing portfolio Kenya",
    "vehicle transformation Nairobi",
  ],
  alternates: {
    canonical: "https://ultrashineauto.co.ke/gallery",
  },
  openGraph: {
    title: "Car Detailing Results & Gallery | Ultra Shine Auto Nairobi",
    description: "Browse our portfolio of premium car wraps, ceramic coatings, PPF installations, and custom builds in Nairobi.",
    url: "https://ultrashineauto.co.ke/gallery",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Car detailing gallery at Ultra Shine Auto Nairobi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Car Detailing Results Nairobi | Ultra Shine Auto",
    description: "Browse stunning before-and-after photos of car wraps, ceramic coatings & more.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function GalleryPage() {
  const [galleryItems, testimonials] = await Promise.all([
    sanityFetch<SanityGalleryItem[]>({ query: ALL_GALLERY_QUERY, tags: ["galleryItem"] }),
    sanityFetch<SanityTestimonial[]>({ query: ALL_TESTIMONIALS_QUERY, tags: ["testimonial"] }),
  ]);

  // Build JSON-LD gallery images
  const galleryJsonLdImages = (galleryItems ?? [])
    .filter((item) => item.image?.asset)
    .slice(0, 20)
    .map((item) => ({
      url: urlFor(item.image).width(800).height(600).url(),
      caption: item.title,
    }));

  return (
    <main>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Gallery", href: "/gallery" }]} />
      {galleryJsonLdImages.length > 0 && <ImageGalleryJsonLd images={galleryJsonLdImages} />}
      <GalleryClient
        galleryItems={galleryItems ?? []}
        testimonials={testimonials ?? []}
      />
    </main>
  );
}
