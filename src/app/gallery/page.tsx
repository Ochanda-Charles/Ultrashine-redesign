"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Star } from "lucide-react";
import {
  fadeInUp,
  staggerContainer,
  staggerItem,
  smoothTransition,
  viewportOnce,
} from "@/lib/animations";
import {
  galleryItems,
  galleryCategories,
  testimonials,
} from "@/data/site-data";

export default function GalleryPage() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered =
    activeFilter === "All"
      ? galleryItems
      : galleryItems.filter((item) => item.category === activeFilter);

  const openLightbox = (i: number) => setLightboxIndex(i);
  const closeLightbox = () => setLightboxIndex(null);

  const goPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : prev === 0 ? filtered.length - 1 : prev - 1
    );
  }, [filtered.length]);

  const goNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : prev === filtered.length - 1 ? 0 : prev + 1
    );
  }, [filtered.length]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, goPrev, goNext]);

  return (
    <main>
      {/* Hero */}
      <section className="pb-12 pt-32 lg:pt-40">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <motion.span
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={smoothTransition}
            className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400"
          >
            Portfolio
          </motion.span>
          <motion.h1
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.1 }}
            className="font-display text-4xl font-bold text-white sm:text-5xl lg:text-6xl"
          >
            Our <span className="text-gold-400">Work</span>
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.2 }}
            className="mx-auto mt-4 max-w-xl text-lg text-charcoal-300"
          >
            Every vehicle tells a story. Here are some of our favourites.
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
            {galleryCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setActiveFilter(cat);
                  setLightboxIndex(null);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  activeFilter === cat
                    ? "bg-gold-500 text-charcoal-900 shadow-lg shadow-gold-500/20"
                    : "border border-charcoal-600 text-charcoal-300 hover:border-gold-500/30 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="pb-24 lg:pb-32">
        <div className="mx-auto max-w-7xl px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:auto-rows-[200px] lg:auto-rows-[260px]"
            >
              {filtered.map((item, i) => (
                <motion.button
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04, duration: 0.4 }}
                  onClick={() => openLightbox(i)}
                  className={`group relative overflow-hidden rounded-xl ${item.span ?? ""}`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Hover overlay */}
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-charcoal-900/80 via-charcoal-900/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <div className="p-4">
                      <span className="mb-1 inline-block rounded-full bg-gold-500/20 px-2 py-0.5 text-xs font-semibold text-gold-400">
                        {item.category}
                      </span>
                      <p className="text-sm font-medium text-white">
                        {item.vehicle}
                      </p>
                    </div>
                  </div>
                  <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 transition-colors duration-300 group-hover:ring-gold-500/30" />
                </motion.button>
              ))}
            </motion.div>
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-lg text-charcoal-400">
                No items in this category yet.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && filtered[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/95 backdrop-blur-sm"
            onClick={closeLightbox}
          >
            {/* Close */}
            <button
              onClick={closeLightbox}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-gold-500/40 hover:text-gold-400"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Prev / Next */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              className="absolute left-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-gold-500/40 hover:text-gold-400"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              className="absolute right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-gold-500/40 hover:text-gold-400"
              aria-label="Next image"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* Image + info */}
            <div
              className="flex max-h-[90vh] w-[90vw] max-w-5xl flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={lightboxIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="relative h-[65vh] w-full"
                >
                  <Image
                    src={filtered[lightboxIndex].src}
                    alt={filtered[lightboxIndex].alt}
                    fill
                    className="rounded-lg object-contain"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Caption */}
              <div className="mt-4 text-center">
                <p className="font-display text-lg font-bold text-white">
                  {filtered[lightboxIndex].vehicle}
                </p>
                <p className="mt-1 max-w-lg text-sm text-charcoal-300">
                  {filtered[lightboxIndex].description}
                </p>
              </div>
            </div>

            {/* Counter */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
              <span className="font-mono text-sm text-charcoal-300">
                {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                {String(filtered.length).padStart(2, "0")}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Testimonials */}
      <section className="bg-charcoal-800/50 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mb-12 text-center"
          >
            <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400">
              What Our Clients Say
            </span>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Client <span className="text-gold-400">Reviews</span>
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {testimonials.map((t) => (
              <motion.div
                key={t.author}
                variants={staggerItem}
                transition={smoothTransition}
                className="rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6 transition-colors duration-200 hover:border-gold-500/20"
              >
                <div className="mb-3 flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-gold-400 text-gold-400"
                    />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-charcoal-200">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-4 border-t border-charcoal-700 pt-4">
                  <p className="text-sm font-semibold text-white">{t.author}</p>
                  <p className="text-xs text-charcoal-400">{t.vehicle}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </main>
  );
}
