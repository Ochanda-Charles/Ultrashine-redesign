import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortableText } from "next-sanity";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { sanityFetch } from "@/sanity/lib/fetch";
import { POST_BY_SLUG_QUERY, ALL_POSTS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanityBlogPost } from "@/sanity/lib/types";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await sanityFetch<SanityBlogPost[]>({
    query: ALL_POSTS_QUERY,
    tags: ["blogPost"],
  });
  return (posts ?? []).map((post) => ({ slug: post.slug.current }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await sanityFetch<SanityBlogPost>({
    query: POST_BY_SLUG_QUERY,
    params: { slug },
    tags: ["blogPost"],
  });

  if (!post) return {};

  return {
    title: `${post.title} | Ultra Shine Auto Blog`,
    description: post.excerpt ?? "",
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await sanityFetch<SanityBlogPost>({
    query: POST_BY_SLUG_QUERY,
    params: { slug },
    tags: ["blogPost"],
  });

  if (!post) notFound();

  return (
    <main className="pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pt-40">
      <article className="mx-auto max-w-3xl px-4 sm:px-6">
        {/* Back link */}
        <Link
          href="/blog"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-charcoal-400 transition-colors hover:text-brand-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blog
        </Link>

        {/* Header */}
        <header className="mb-10">
          {post.category && (
            <span className="mb-3 inline-block rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-400">
              {post.category}
            </span>
          )}
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl">
            {post.title}
          </h1>
          {post.publishedAt && (
            <div className="mt-4 flex items-center gap-2 text-sm text-charcoal-400">
              <Calendar className="h-4 w-4" />
              {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
          )}
        </header>

        {/* Cover Image */}
        {post.coverImage && (
          <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-2xl">
            <Image
              src={urlFor(post.coverImage).width(1200).height(675).url()}
              alt={post.title}
              fill
              priority
              className="object-cover"
            />
          </div>
        )}

        {/* Body */}
        {post.body && (
          <div className="prose prose-invert prose-gold max-w-none prose-headings:font-display prose-headings:text-white prose-p:text-charcoal-200 prose-p:leading-relaxed prose-a:text-brand-400 prose-a:no-underline hover:prose-a:underline prose-strong:text-white prose-img:rounded-xl">
            <PortableText value={post.body} />
          </div>
        )}

        {/* Footer CTA */}
        <div className="mt-16 rounded-2xl border border-charcoal-700 bg-charcoal-800 p-8 text-center">
          <p className="font-display text-xl font-bold text-white">
            Want this for your vehicle?
          </p>
          <p className="mt-2 text-sm text-charcoal-300">
            Get in touch with our team to discuss your project.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-charcoal-900 transition-colors hover:bg-brand-400"
          >
            Contact Us
          </Link>
        </div>
      </article>
    </main>
  );
}
