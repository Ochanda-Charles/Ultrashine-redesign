"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import {
  fadeInUp,
  staggerContainer,
  staggerItem,
  smoothTransition,
  viewportOnce,
} from "@/lib/animations";

interface GalleryImage {
  src: string;
  alt: string;
  span: string;
}

interface BuildGalleryProps {
  images?: Array<{ src: string; alt: string }>;
  title?: string;
}

const spanPattern = [
  "sm:col-span-2 sm:row-span-2", "", "", "sm:col-span-2", "", "", "", "",
];

const defaultGalleryImages: GalleryImage[] = [
  { src: "/b81.jpg", alt: "B8.5 A5 — Front three-quarter view", span: "sm:col-span-2 sm:row-span-2" },
  { src: "/b82.jpg", alt: "B8.5 A5 — Side profile", span: "" },
  { src: "/b83.jpg", alt: "B8.5 A5 — Rear detail", span: "" },
  { src: "/b84.jpg", alt: "B8.5 A5 — Engine bay", span: "sm:col-span-2" },
  { src: "/b81.jpg", alt: "B8.5 A5 — Wheel detail", span: "" },
  { src: "/b82.jpg", alt: "B8.5 A5 — Interior cockpit", span: "" },
  { src: "/b83.jpg", alt: "B8.5 A5 — Ceramic coating reflection", span: "" },
  { src: "/b84.jpg", alt: "B8.5 A5 — Rear three-quarter", span: "" },
];

export function BuildGallery({ images, title }: BuildGalleryProps) {
  const galleryImages: GalleryImage[] = images && images.length > 0
    ? images.map((img, i) => ({ ...img, span: spanPattern[i % spanPattern.length] }))
    : defaultGalleryImages;
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = (i: number) => setLightboxIndex(i);
  const closeLightbox = () => setLightboxIndex(null);

  const goPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : prev === 0 ? galleryImages.length - 1 : prev - 1
    );
  }, []);

  const goNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : prev === galleryImages.length - 1 ? 0 : prev + 1
    );
  }, []);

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
    <section className="bg-charcoal-800/50 py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          transition={smoothTransition}
          className="mb-12 text-center"
        >
          <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-brand-400">
            Gallery
          </span>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl lg:text-5xl">
            The <span className="text-brand-400">Full Picture</span>
          </h2>
        </motion.div>

        {/* Bento grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 sm:auto-rows-[180px] md:auto-rows-[200px] lg:auto-rows-[240px]"
        >
          {galleryImages.map((img, i) => (
            <motion.button
              key={i}
              variants={staggerItem}
              transition={smoothTransition}
              onClick={() => openLightbox(i)}
              className={`group relative overflow-hidden rounded-xl ${img.span}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-charcoal-900/0 transition-colors duration-300 group-hover:bg-charcoal-900/30" />
              <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 transition-colors duration-300 group-hover:ring-brand-500/30" />
              {/* Shadow on hover */}
              <div className="absolute inset-0 shadow-none transition-shadow duration-300 group-hover:shadow-xl group-hover:shadow-charcoal-900/50" />
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/95 backdrop-blur-sm"
            onClick={closeLightbox}
          >
            {/* Close button */}
            <button
              onClick={closeLightbox}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-brand-500/40 hover:text-brand-400"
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
              className="absolute left-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-brand-500/40 hover:text-brand-400"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              className="absolute right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-brand-500/40 hover:text-brand-400"
              aria-label="Next image"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* Image */}
            <AnimatePresence mode="wait">
              <motion.div
                key={lightboxIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className="relative h-[60vh] w-[92vw] max-w-5xl sm:h-[70vh] sm:w-[90vw] md:h-[80vh]"
                onClick={(e) => e.stopPropagation()}
              >
                <Image
                  src={galleryImages[lightboxIndex].src}
                  alt={galleryImages[lightboxIndex].alt}
                  fill
                  className="rounded-lg object-contain"
                />
              </motion.div>
            </AnimatePresence>

            {/* Counter */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
              <span className="font-mono text-sm text-charcoal-300">
                {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                {String(galleryImages.length).padStart(2, "0")}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
