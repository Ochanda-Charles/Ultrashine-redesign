import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { DEFAULT_OG_IMAGE } from "@/lib/constants";
import { BlogClient } from "./BlogClient";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_POSTS_QUERY } from "@/sanity/lib/queries";
import type { SanityBlogPost } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "Auto Detailing Blog | Tips & Insights from Nairobi",
  description:
    "Expert tips, build stories, product reviews & industry insights from East Africa's premier auto detailing studio. Stay ahead with Ultra Shine Auto.",
  keywords: [
    "auto detailing tips Nairobi",
    "car care blog Kenya",
    "ceramic coating guide",
    "PPF maintenance tips",
    "car wrapping insights",
    "detailing industry news",
    "vehicle care advice Nairobi",
    "auto detailing blog East Africa",
  ],
  alternates: {
    canonical: "https://ultrashineauto.co.ke/blog",
  },
  openGraph: {
    title: "Auto Detailing Blog | Ultra Shine Auto Nairobi",
    description: "Tips, build stories, product reviews, and industry insights from East Africa's premier auto detailing studio.",
    url: "https://ultrashineauto.co.ke/blog",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Ultra Shine Auto blog — auto detailing insights" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Auto Detailing Blog | Ultra Shine Auto",
    description: "Expert tips and insights from East Africa's premier auto detailing studio.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function BlogPage() {
  const posts = await sanityFetch<SanityBlogPost[]>({
    query: ALL_POSTS_QUERY,
    tags: ["blogPost"],
  });

  return (
    <main>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }]} />
      <Breadcrumbs items={[{ label: "Blog", href: "/blog" }]} />
      <BlogClient posts={posts ?? []} />
    </main>
  );
}
