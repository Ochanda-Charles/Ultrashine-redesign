"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

interface BuildSlide {
  _id: string;
  title: string;
  slug: string;
  subtitle?: string;
  nickname?: string;
  heroImageUrl: string;
  description?: string;
  tag?: string;
  stats?: {
    bhp?: number;
    torque?: number;
    zeroToHundred?: number;
    hundredToTwoHundred?: number;
  };
}

interface BuildsShowcaseProps {
  builds: BuildSlide[];
}

const ease = [0.22, 1, 0.36, 1] as const;

function StatCell({
  value,
  unit,
  label,
}: {
  value: number | string;
  unit: string;
  label: string;
}) {
  return (
    <div className="flex flex-col px-5 py-3 sm:px-7 sm:py-4">
      <span className="font-mono text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
        {value}
        <span className="ml-1 text-sm font-semibold text-brand-400 sm:text-base">
          {unit}
        </span>
      </span>
      <span className="mt-1 text-[10px] font-medium uppercase tracking-widest text-charcoal-400 sm:text-xs">
        {label}
      </span>
    </div>
  );
}

export function BuildsShowcase({ builds }: BuildsShowcaseProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasMultiple = builds.length > 1;
  const currentBuild = builds[currentIndex];

  const goTo = useCallback((index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
  }, []);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? builds.length - 1 : prev - 1));
    setIsAutoPlaying(false);
  }, [builds.length]);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === builds.length - 1 ? 0 : prev + 1));
  }, [builds.length]);

  // Pause auto-play when hero is not in viewport
  const sectionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !hasMultiple) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) setIsAutoPlaying(false);
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMultiple]);

  // Auto-play carousel
  useEffect(() => {
    if (!hasMultiple || !isAutoPlaying) return;
    autoPlayRef.current = setInterval(goNext, 5000);
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [hasMultiple, isAutoPlaying, goNext]);

  // Keyboard navigation
  useEffect(() => {
    if (!hasMultiple) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") {
        setIsAutoPlaying(false);
        goNext();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [hasMultiple, goPrev, goNext]);

  if (!currentBuild) return null;

  const stats = currentBuild.stats;
  const hasStats = stats && (stats.bhp || stats.torque || stats.zeroToHundred);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[60vh] overflow-hidden bg-charcoal-900 sm:min-h-[70vh] md:h-screen md:min-h-[700px]"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      {/* Background images — crossfade with zoom */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={currentBuild._id}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease }}
          className="absolute inset-0"
        >
          <Image
            src={currentBuild.heroImageUrl}
            alt={currentBuild.title}
            fill
            priority={currentIndex === 0}
            className="object-cover"
            sizes="100vw"
          />
        </motion.div>
      </AnimatePresence>

      {/* Heavy gradient overlays for dramatic depth */}
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/60 to-charcoal-900/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/80 via-charcoal-900/20 to-transparent" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(13,13,13,0.7) 100%)",
        }}
      />

      {/* Cinematic letterbox bars */}
      <div className="absolute top-0 left-0 z-10 h-16 w-full bg-gradient-to-b from-charcoal-900/80 to-transparent" />
      <div className="absolute bottom-0 left-0 z-10 h-32 w-full bg-gradient-to-t from-charcoal-900 to-transparent" />

      {/* Large watermark car name */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`watermark-${currentBuild._id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
        >
          <span className="whitespace-nowrap font-display text-[8rem] font-bold uppercase leading-none text-white opacity-[0.03] sm:text-[12rem] lg:text-[18rem]">
            {currentBuild.nickname || currentBuild.title}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Content — left side, vertically centered */}
      <div className="relative z-20 flex h-full items-end pb-32 lg:items-center lg:pb-0">
        <div className="mx-auto w-full max-w-7xl px-6">
          <div className="max-w-2xl">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-brand-400 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                {currentBuild.tag || "Build"}
              </span>
            </motion.div>

            {/* Title */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBuild._id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.6, ease }}
              >
                <h1 className="mt-5 font-display text-4xl font-bold leading-[0.95] text-white sm:text-5xl md:text-6xl lg:text-8xl xl:text-9xl">
                  {currentBuild.title}
                </h1>
                {currentBuild.subtitle && (
                  <p className="mt-3 text-lg text-charcoal-200 lg:text-xl">
                    {currentBuild.subtitle}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Stat bar */}
            {hasStats && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`stats-${currentBuild._id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="mt-6 inline-flex flex-wrap items-stretch divide-x divide-white/10 rounded-xl border border-white/10 bg-charcoal-900/40 backdrop-blur-xl sm:mt-8 sm:rounded-2xl"
                >
                  {stats.bhp && (
                    <StatCell value={stats.bhp} unit="BHP" label="Peak Power" />
                  )}
                  {stats.torque && (
                    <StatCell
                      value={stats.torque}
                      unit="NM"
                      label="Peak Torque"
                    />
                  )}
                  {stats.zeroToHundred && (
                    <StatCell
                      value={stats.zeroToHundred}
                      unit="s"
                      label="0\u2013100 km/h"
                    />
                  )}
                  {stats.hundredToTwoHundred && (
                    <StatCell
                      value={stats.hundredToTwoHundred}
                      unit="s"
                      label="100\u2013200 km/h"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            )}

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="mt-8"
            >
              <Link
                href={`/builds/${currentBuild.slug}`}
                className="group inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-brand-400/50 hover:bg-brand-500/10 hover:text-brand-400"
              >
                Explore This Build
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Slide counter — top right */}
      <div className="absolute top-28 right-6 z-30 hidden lg:block lg:right-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex items-baseline gap-1 font-mono"
          >
            <span className="text-3xl font-bold text-white">
              {String(currentIndex + 1).padStart(2, "0")}
            </span>
            <span className="text-charcoal-500">/</span>
            <span className="text-sm text-charcoal-400">
              {String(builds.length).padStart(2, "0")}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation arrows */}
      {hasMultiple && (
        <>
          <button
            onClick={goPrev}
            className="absolute left-4 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-charcoal-900/40 text-white backdrop-blur-sm transition-all duration-300 hover:border-brand-400/40 hover:bg-charcoal-900/60 hover:text-brand-400 lg:left-10 lg:h-14 lg:w-14"
            aria-label="Previous build"
          >
            <ChevronLeft className="h-5 w-5 lg:h-6 lg:w-6" />
          </button>
          <button
            onClick={() => {
              setIsAutoPlaying(false);
              goNext();
            }}
            className="absolute right-4 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-charcoal-900/40 text-white backdrop-blur-sm transition-all duration-300 hover:border-brand-400/40 hover:bg-charcoal-900/60 hover:text-brand-400 lg:right-10 lg:h-14 lg:w-14"
            aria-label="Next build"
          >
            <ChevronRight className="h-5 w-5 lg:h-6 lg:w-6" />
          </button>
        </>
      )}

      {/* Progress bar + dots — bottom */}
      {hasMultiple && (
        <div className="absolute bottom-8 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-4">
          {/* Progress dots */}
          <div className="flex gap-2">
            {builds.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className="group relative flex h-6 items-center"
                aria-label={`Go to build ${i + 1}`}
              >
                <span
                  className={`block rounded-full transition-all duration-500 ${
                    i === currentIndex
                      ? "h-1 w-10 bg-brand-400"
                      : "h-1 w-3 bg-white/20 group-hover:bg-white/40"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Vertical text — right side accent */}
      <div className="absolute right-6 bottom-32 z-20 hidden lg:right-10 lg:block">
        <p
          className="font-mono text-[10px] uppercase tracking-[0.3em] text-charcoal-500"
          style={{ writingMode: "vertical-rl" }}
        >
          Ultra Shine Signature Builds
        </p>
      </div>
    </section>
  );
}
