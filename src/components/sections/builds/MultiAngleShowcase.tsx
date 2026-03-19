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

interface MultiAngleShowcaseProps {
  angles?: Angle[];
}

const defaultAngles: Angle[] = [
  {
    src: "/images/builds/m4-after.jpg",
    label: "Front Profile",
    caption: "Aggressive stance with carbon fiber splitter and signature lighting",
  },
  {
    src: "/images/builds/m4-before.jpg",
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

/* ── Corner Frame Decoration ───────────────────────────────────────────── */

function CornerFrames() {
  const size = "h-8 w-8 sm:h-12 sm:w-12";
  return (
    <>
      {/* Top-left */}
      <div className={`absolute left-4 top-4 z-20 ${size} sm:left-8 sm:top-8`}>
        <div className="absolute left-0 top-0 h-full w-px bg-gradient-to-b from-brand-400/60 to-transparent" />
        <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-brand-400/60 to-transparent" />
      </div>
      {/* Top-right */}
      <div className={`absolute right-4 top-4 z-20 ${size} sm:right-8 sm:top-8`}>
        <div className="absolute right-0 top-0 h-full w-px bg-gradient-to-b from-brand-400/60 to-transparent" />
        <div className="absolute right-0 top-0 h-px w-full bg-gradient-to-l from-brand-400/60 to-transparent" />
      </div>
      {/* Bottom-left */}
      <div className={`absolute bottom-4 left-4 z-20 ${size} sm:bottom-8 sm:left-8`}>
        <div className="absolute bottom-0 left-0 h-full w-px bg-gradient-to-t from-brand-400/60 to-transparent" />
        <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-brand-400/60 to-transparent" />
      </div>
      {/* Bottom-right */}
      <div className={`absolute bottom-4 right-4 z-20 ${size} sm:bottom-8 sm:right-8`}>
        <div className="absolute bottom-0 right-0 h-full w-px bg-gradient-to-t from-brand-400/60 to-transparent" />
        <div className="absolute bottom-0 right-0 h-px w-full bg-gradient-to-l from-brand-400/60 to-transparent" />
      </div>
    </>
  );
}

/* ── Mobile Carousel ────────────────────────────────────────────────────── */

function MobileCarousel({ angles }: { angles: Angle[] }) {
  const [current, setCurrent] = useState(0);

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 text-center sm:mb-10">
          <span className="mb-2 inline-block text-xs font-semibold uppercase tracking-widest text-brand-400 sm:text-sm">
            360° Showcase
          </span>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Every <span className="text-brand-400">Angle</span>
          </h2>
        </div>

        {/* Image with overlays */}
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

          {/* Gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/60 via-transparent to-charcoal-900/20" />
          <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />

          {/* Corner frames */}
          <CornerFrames />

          {/* Counter badge overlay */}
          <div className="absolute right-3 top-3 z-20 rounded-lg border border-white/10 bg-charcoal-900/70 px-3 py-1.5 backdrop-blur-sm sm:right-4 sm:top-4">
            <span className="font-mono text-xs font-semibold text-brand-400">
              {String(current + 1).padStart(2, "0")} / {String(angles.length).padStart(2, "0")}
            </span>
          </div>

          {/* Label badge overlay */}
          <div className="absolute bottom-3 left-3 z-20 rounded-lg border border-white/10 bg-charcoal-900/70 px-3 py-1.5 backdrop-blur-sm sm:bottom-4 sm:left-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-white sm:text-sm">
              {angles[current].label}
            </span>
          </div>
        </div>

        {/* Caption */}
        <p className="mt-4 text-center text-sm text-charcoal-300 sm:mt-5 sm:text-base">
          {angles[current].caption}
        </p>

        {/* Nav arrows + dots */}
        <div className="mt-5 flex items-center justify-center gap-4 sm:gap-6">
          <button
            onClick={() =>
              setCurrent((p) => (p === 0 ? angles.length - 1 : p - 1))
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-brand-500/40 hover:text-brand-400 sm:h-10 sm:w-10"
            aria-label="Previous angle"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          <div className="flex gap-2">
            {angles.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === current
                    ? "w-6 bg-brand-400"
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
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:border-brand-500/40 hover:text-brand-400 sm:h-10 sm:w-10"
            aria-label="Next angle"
          >
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ── Desktop Scroll-Driven Showcase ─────────────────────────────────────── */

function DesktopShowcase({ angles }: { angles: Angle[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const totalScroll = window.innerHeight * (angles.length - 1);

      // Build a single timeline that controls all image + caption transitions
      const tl = gsap.timeline();

      angles.forEach((_, i) => {
        if (i > 0) {
          // Crossfade: fade out previous image, fade in current
          tl.to(
            section.querySelector(`.angle-image-${i - 1}`),
            { opacity: 0, duration: 0.5, ease: "none" },
            i - 0.5
          );
          tl.fromTo(
            section.querySelector(`.angle-image-${i}`),
            { opacity: 0 },
            { opacity: 1, duration: 0.5, ease: "none" },
            i - 0.5
          );

          // Fade out previous caption, fade in current
          tl.to(
            section.querySelector(`.angle-caption-${i - 1}`),
            { opacity: 0, y: -20, duration: 0.4, ease: "power2.in" },
            i - 0.5
          );
          tl.fromTo(
            section.querySelector(`.angle-caption-${i}`),
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
            i - 0.2
          );
        }
      });

      // Pin the section and scrub the timeline
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: `+=${totalScroll}`,
        pin: true,
        scrub: 0.5,
        animation: tl,
        onUpdate: (self) => {
          const index = Math.min(
            Math.floor(self.progress * angles.length),
            angles.length - 1
          );
          setActiveIndex(index);
        },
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

      {/* Corner frame decoration */}
      <CornerFrames />

      {/* Subtle scan-line overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-10 opacity-[0.03]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.05) 2px, rgba(255,255,255,0.05) 4px)",
        }}
      />

      {/* Header */}
      <div className="absolute left-0 right-0 top-0 z-20 px-6 pt-12 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <span className="mb-2 inline-block text-sm font-semibold uppercase tracking-widest text-brand-400">
            360° Showcase
          </span>
          <h2 className="font-display text-3xl font-bold text-white lg:text-5xl">
            Every <span className="text-brand-400">Angle</span>
          </h2>
        </div>
      </div>

      {/* Active counter badge — top right */}
      <div className="absolute right-6 top-12 z-20 rounded-xl border border-white/10 bg-charcoal-900/60 px-4 py-2.5 backdrop-blur-sm lg:right-10">
        <span className="font-mono text-sm font-semibold text-brand-400 lg:text-base">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(angles.length).padStart(2, "0")}
        </span>
      </div>

      {/* Caption — bottom left */}
      <div className="absolute bottom-0 left-0 right-0 z-20 px-6 pb-14 lg:px-10 lg:pb-16">
        <div className="relative mx-auto max-w-7xl">
          {angles.map((angle, i) => (
            <div
              key={i}
              className={`angle-caption-${i} ${i === 0 ? "" : "absolute bottom-0 left-0 right-0"}`}
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              <div className="max-w-md rounded-xl border border-white/10 bg-charcoal-900/50 p-5 backdrop-blur-sm lg:max-w-lg lg:p-6">
                <h3 className="text-xl font-bold text-white lg:text-2xl">
                  {angle.label}
                </h3>
                <p className="mt-2 text-sm text-charcoal-200 lg:text-base">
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
                  ? "text-brand-400 opacity-100"
                  : "text-charcoal-400 opacity-0 group-hover:opacity-100"
              }`}
            >
              {angle.label}
            </span>
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                i === activeIndex
                  ? "w-8 bg-brand-400"
                  : "w-3 bg-white/30"
              }`}
            />
          </div>
        ))}
      </div>

      {/* Scroll indicator — bottom center */}
      <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2">
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="text-[10px] uppercase tracking-widest text-charcoal-400">
            Scroll to explore
          </span>
        </motion.div>
      </div>
    </section>
  );
}

/* ── Export ──────────────────────────────────────────────────────────────── */

export function MultiAngleShowcase({ angles: cmsAngles }: MultiAngleShowcaseProps) {
  const isMobile = useIsMobile();
  const angles = cmsAngles && cmsAngles.length > 0 ? cmsAngles : defaultAngles;

  return isMobile ? <MobileCarousel angles={angles} /> : <DesktopShowcase angles={angles} />;
}
