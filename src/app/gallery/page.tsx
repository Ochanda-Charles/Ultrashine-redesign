import type { Metadata } from "next";
import { GalleryClient } from "./GalleryClient";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_GALLERY_QUERY, ALL_TESTIMONIALS_QUERY } from "@/sanity/lib/queries";
import type { SanityGalleryItem, SanityTestimonial } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "Gallery | Ultra Shine Auto Nairobi",
  description:
    "Browse our portfolio of premium car wraps, ceramic coatings, PPF installations, and custom builds completed at Ultra Shine Auto in Nairobi.",
};

export default async function GalleryPage() {
  const [galleryItems, testimonials] = await Promise.all([
    sanityFetch<SanityGalleryItem[]>({ query: ALL_GALLERY_QUERY, tags: ["galleryItem"] }),
    sanityFetch<SanityTestimonial[]>({ query: ALL_TESTIMONIALS_QUERY, tags: ["testimonial"] }),
  ]);

  return (
    <main>
      <GalleryClient
        galleryItems={galleryItems ?? []}
        testimonials={testimonials ?? []}
      />
    </main>
  );
}
