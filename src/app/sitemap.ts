import type { MetadataRoute } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_BUILDS_QUERY, ALL_POSTS_QUERY } from "@/sanity/lib/queries";
import type { SanityBuild, SanityBlogPost } from "@/sanity/lib/types";

// Sanity always returns _updatedAt but our types don't include it
type WithTimestamps<T> = T & { _updatedAt?: string };

const BASE_URL = "https://ultrashineauto.co.ke";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static routes with priority
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE_URL}/services`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/gallery`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/builds`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/blog`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/velocity-forged`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  ];

  // Dynamic build pages
  const builds = await sanityFetch<WithTimestamps<SanityBuild>[]>({ query: ALL_BUILDS_QUERY, tags: ["build"] });
  const buildRoutes: MetadataRoute.Sitemap = (builds ?? []).map((build) => ({
    url: `${BASE_URL}/builds/${build.slug.current}`,
    lastModified: new Date(build._updatedAt ?? Date.now()),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  // Dynamic blog posts
  const posts = await sanityFetch<WithTimestamps<SanityBlogPost>[]>({ query: ALL_POSTS_QUERY, tags: ["blogPost"] });
  const blogRoutes: MetadataRoute.Sitemap = (posts ?? []).map((post) => ({
    url: `${BASE_URL}/blog/${post.slug.current}`,
    lastModified: new Date(post.publishedAt ?? post._updatedAt ?? Date.now()),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...buildRoutes, ...blogRoutes];
}
