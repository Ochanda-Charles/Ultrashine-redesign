import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_WHEELS_QUERY } from "@/sanity/lib/queries";
import type { SanityWheelProduct } from "@/sanity/lib/types";
import { RimPreviewClient } from "./RimPreviewClient";

export const metadata: Metadata = {
  title: "AI Vehicle Preview | Paint, Wraps, Wheels & More — Ultra Shine Auto",
  description:
    "Upload a photo of your car and preview paint, wraps, tint, wheels & more with AI. See changes before you commit — powered by Ultra Shine Auto, Nairobi.",
};

export default async function RimPreviewPage() {
  const wheels = await sanityFetch<SanityWheelProduct[]>({
    query: ALL_WHEELS_QUERY,
    tags: ["wheelProduct"],
  });

  return <RimPreviewClient wheels={wheels ?? []} />;
}
