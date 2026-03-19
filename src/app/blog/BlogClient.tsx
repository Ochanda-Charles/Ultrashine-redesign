"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Calendar, ArrowRight } from "lucide-react";
import {
  fadeInUp,
  staggerContainer,
  staggerItem,
  smoothTransition,
  viewportOnce,
} from "@/lib/animations";
import { urlFor } from "@/sanity/lib/image";
import type { SanityBlogPost } from "@/sanity/lib/types";

interface Props {
  posts: SanityBlogPost[];
}

export function BlogClient({ posts }: Props) {
  const categories = [
    "All",
    ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean))),
  ];

  const [activeFilter, setActiveFilter] = useState("All");

  const filtered =
    activeFilter === "All"
      ? posts
      : posts.filter((p) => p.category === activeFilter);

  return (
    <>
      {/* Hero */}
      <section className="pb-8 pt-28 sm:pb-12 sm:pt-32 lg:pt-40">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <motion.span
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={smoothTransition}
            className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-brand-400"
          >
            Insights & Stories
          </motion.span>
          <motion.h1
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.1 }}
            className="font-display text-3xl font-bold text-white sm:text-4xl md:text-5xl lg:text-6xl"
          >
            The <span className="text-brand-400">Blog</span>
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.2 }}
            className="mx-auto mt-4 max-w-xl text-lg text-charcoal-300"
          >
            Tips, build stories, product reviews, and behind-the-scenes from our
            studio.
          </motion.p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="pb-12">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.3 }}
            className="flex gap-2 overflow-x-auto pb-2 scrollbar-none sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat as string)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  activeFilter === cat
                    ? "bg-brand-400 text-white shadow-lg shadow-brand-500/20"
                    : "border border-charcoal-600 text-charcoal-300 hover:border-brand-500/30 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Post Grid */}
      <section className="pb-24 lg:pb-32">
        <div className="mx-auto max-w-7xl px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, y: -16 }}
              viewport={viewportOnce}
              className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3"
            >
              {filtered.map((post) => (
                <motion.article
                  key={post._id}
                  variants={staggerItem}
                  transition={smoothTransition}
                  className="group overflow-hidden rounded-2xl border border-charcoal-700 bg-charcoal-800 transition-colors duration-300 hover:border-brand-500/30"
                >
                  <Link href={`/blog/${post.slug.current}`}>
                    {/* Cover Image */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-charcoal-700">
                      {post.coverImage ? (
                        <Image
                          src={urlFor(post.coverImage).width(600).height(375).url()}
                          alt={post.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-charcoal-700 to-charcoal-800">
                          <span className="font-display text-2xl font-bold text-charcoal-600">
                            US
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-800 via-transparent to-transparent" />
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      {post.category && (
                        <span className="mb-2 inline-block rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-400">
                          {post.category}
                        </span>
                      )}
                      <h2 className="font-display text-lg font-bold text-white transition-colors duration-200 group-hover:text-brand-400">
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal-300">
                          {post.excerpt}
                        </p>
                      )}
                      <div className="mt-4 flex items-center justify-between">
                        {post.publishedAt && (() => {
                          const d = new Date(post.publishedAt);
                          if (isNaN(d.getTime())) return null;
                          return (
                            <span className="flex items-center gap-1.5 text-xs text-charcoal-400">
                              <Calendar className="h-3.5 w-3.5" />
                              {d.toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          );
                        })()}
                        <span className="flex items-center gap-1 text-xs font-medium text-brand-400 transition-transform duration-200 group-hover:translate-x-1">
                          Read more <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-lg text-charcoal-400">
                No posts in this category yet.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
