"use client";

import { useRef, useState, useEffect } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface Angle {
  src: string;
  label: string;
  caption: string;
}

const angles: Angle[] = [
  {
    src: "/ultrashine_transparent.png",
    label: "Front Profile",
    caption: "Aggressive stance with carbon fiber splitter and signature lighting",
  },
  {
    src: "/ultrashine_transparent2.png",
    label: "Side Profile",
    caption: "Clean lines accentuated by the lowered suspension and forged wheels",
  },
  {
    src: "/ultrashine_transparent.png",
    label: "Rear Three-Quarter",
    caption: "Carbon diffuser and quad exhaust tips define the rear presence",
  },
  {
    src: "/ultrashine_transparent2.png",
    label: "Detail Shot",
    caption: "Ceramic Pro 9H coating delivering mirror-like depth and clarity",
  },
];

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return isMobile;
}

/* ── Mobile Carousel ────────────────────────────────────────────────────── */

function MobileCarousel() {
  const [current, setCurrent] = useState(0);

  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400">
            360° Showcase
          </span>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Every <span className="text-gold-400">Angle</span>
          </h2>
        </div>

        {/* Image */}
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0"
            >
              <Image
                src={angles[current].src}
                alt={angles[current].label}
                fill
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
        </div>

        {/* Caption */}
        <div className="mt-6 text-center">
          <p className="font-mono text-sm text-gold-400">
            {angles[current].label}
          </p>
          <p className="mt-1 text-charcoal-300">
            {angles[current].caption}
          </p>
        </div>

        {/* Nav arrows + dots */}
        <div className="mt-6 flex items-center justify-center gap-6">
          <button
            onClick={() =>
              setCurrent((p) => (p === 0 ? angles.length - 1 : p - 1))
            }
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-gold-500/40 hover:text-gold-400"
            aria-label="Previous angle"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex gap-2">
            {angles.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === current
                    ? "w-6 bg-gold-400"
                    : "w-2 bg-charcoal-500 hover:bg-charcoal-400"
                }`}
                aria-label={`View angle ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={() =>
              setCurrent((p) => (p === angles.length - 1 ? 0 : p + 1))
            }
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-gold-500/40 hover:text-gold-400"
            aria-label="Next angle"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ── Desktop Scroll-Driven Showcase ─────────────────────────────────────── */

function DesktopShowcase() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      // Main pin trigger — pin the entire section while scrolling through 4 viewport heights
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: `+=${window.innerHeight * (angles.length - 1)}`,
        pin: true,
        scrub: true,
        onUpdate: (self) => {
          const progress = self.progress;
          const index = Math.min(
            Math.floor(progress * angles.length),
            angles.length - 1
          );
          setActiveIndex(index);
        },
      });

      // Animate images opacity based on scroll
      angles.forEach((_, i) => {
        const img = section.querySelector(`.angle-image-${i}`);
        if (!img) return;

        const startProgress = i / angles.length;
        const endProgress = (i + 1) / angles.length;

        // Fade in
        if (i > 0) {
          gsap.fromTo(
            img,
            { opacity: 0 },
            {
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: `top+=${window.innerHeight * (i - 0.3)} top`,
                end: `top+=${window.innerHeight * i} top`,
                scrub: true,
              },
            }
          );
        }
      });

      // Animate captions
      angles.forEach((_, i) => {
        const caption = section.querySelector(`.angle-caption-${i}`);
        if (!caption) return;

        gsap.fromTo(
          caption,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: `top+=${window.innerHeight * i * 0.9} top`,
              end: `top+=${window.innerHeight * (i * 0.9 + 0.3)} top`,
              scrub: true,
            },
          }
        );

        // Fade out caption before next
        if (i < angles.length - 1) {
          gsap.fromTo(
            caption,
            { opacity: 1 },
            {
              opacity: 0,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: `top+=${window.innerHeight * (i + 0.6)} top`,
                end: `top+=${window.innerHeight * (i + 0.8)} top`,
                scrub: true,
              },
            }
          );
        }
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="relative h-screen overflow-hidden">
      {/* Background images — stacked, crossfading */}
      <div className="absolute inset-0">
        {angles.map((angle, i) => (
          <div
            key={i}
            className={`angle-image-${i} absolute inset-0`}
            style={{ opacity: i === 0 ? 1 : 0, zIndex: i }}
          >
            <Image
              src={angle.src}
              alt={angle.label}
              fill
              className="object-cover"
              priority={i === 0}
            />
          </div>
        ))}
      </div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-charcoal-900 via-charcoal-900/20 to-charcoal-900/40" />
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-charcoal-900/60 via-transparent to-transparent" />

      {/* Header */}
      <div className="absolute left-0 right-0 top-0 z-20 px-6 pt-12">
        <div className="mx-auto max-w-7xl">
          <span className="mb-2 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400">
            360° Showcase
          </span>
          <h2 className="font-display text-3xl font-bold text-white lg:text-5xl">
            Every <span className="text-gold-400">Angle</span>
          </h2>
        </div>
      </div>

      {/* Captions — positioned bottom-left */}
      <div className="absolute bottom-0 left-0 right-0 z-20 px-6 pb-16">
        <div className="mx-auto max-w-7xl">
          {angles.map((angle, i) => (
            <div
              key={i}
              className={`angle-caption-${i} absolute bottom-16 left-6 right-6`}
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              <div className="max-w-lg">
                <span className="font-mono text-sm text-gold-400">
                  {String(i + 1).padStart(2, "0")} / {String(angles.length).padStart(2, "0")}
                </span>
                <h3 className="mt-2 text-2xl font-bold text-white lg:text-3xl">
                  {angle.label}
                </h3>
                <p className="mt-2 text-charcoal-200 lg:text-lg">
                  {angle.caption}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress dots — right side */}
      <div className="absolute right-6 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-3 lg:right-10">
        {angles.map((angle, i) => (
          <div key={i} className="group flex items-center gap-3">
            <span
              className={`hidden text-xs font-semibold uppercase tracking-wider transition-opacity duration-300 lg:block ${
                i === activeIndex
                  ? "text-gold-400 opacity-100"
                  : "text-charcoal-400 opacity-0 group-hover:opacity-100"
              }`}
            >
              {angle.label}
            </span>
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                i === activeIndex
                  ? "w-8 bg-gold-400"
                  : "w-3 bg-white/30"
              }`}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Export ──────────────────────────────────────────────────────────────── */

export function MultiAngleShowcase() {
  const isMobile = useIsMobile();

  return isMobile ? <MobileCarousel /> : <DesktopShowcase />;
}
