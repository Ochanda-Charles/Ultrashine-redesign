import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Work | Vehicle Transformations by Ultra Shine Auto Nairobi",
  description:
    "Browse our portfolio of vehicle transformations — ceramic coatings, PPF, vinyl wraps, paint correction, interior detailing, and more. Nairobi's finest auto work.",
};

export default function GalleryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
