import type { Metadata } from "next";
import { BlogClient } from "./BlogClient";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_POSTS_QUERY } from "@/sanity/lib/queries";
import type { SanityBlogPost } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "Blog | Ultra Shine Auto Nairobi",
  description:
    "Tips, build stories, product reviews, and industry insights from East Africa's premier auto detailing studio.",
};

export default async function BlogPage() {
  const posts = await sanityFetch<SanityBlogPost[]>({
    query: ALL_POSTS_QUERY,
    tags: ["blogPost"],
  });

  return (
    <main>
      <BlogClient posts={posts ?? []} />
    </main>
  );
}
