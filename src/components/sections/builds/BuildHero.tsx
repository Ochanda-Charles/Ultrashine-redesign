"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import {
  fadeIn,
  fadeInUp,
  staggerContainer,
  staggerItem,
  smoothTransition,
  slowTransition,
} from "@/lib/animations";

gsap.registerPlugin(ScrollTrigger);

interface BuildHeroProps {
  title?: string;
  subtitle?: string;
  tag?: string;
  imageUrl?: string;
  stats?: Array<{ value: string; unit: string; label: string }>;
}

const defaultStats = [
  { value: "550", unit: "BHP", label: "Peak Power" },
  { value: "750", unit: "NM", label: "Peak Torque" },
  { value: "4.0", unit: "s", label: "0–100 km/h" },
  { value: "7.9", unit: "s", label: "100–200 km/h" },
];

export function BuildHero({ title, subtitle, tag, imageUrl, stats }: BuildHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const displayStats = stats && stats.length > 0 ? stats : defaultStats;
  const displayTitle = title || "B8.5A5";

  useGSAP(
    () => {
      gsap.to(".hero-image", {
        yPercent: 15,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      className="relative h-auto min-h-[60vh] overflow-hidden sm:h-[70vh] sm:min-h-[500px]"
    >
      {/* Background image with parallax */}
      <div className="hero-image absolute inset-0 -top-[10%] -bottom-[10%]">
        <Image
          src={imageUrl || "/images/build-hero.jpg"}
          alt={`${displayTitle} — Ultrashine Signature Build`}
          fill
          priority
          className="object-cover"
        />
      </div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/60 to-charcoal-900/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/70 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col justify-end pb-8 pt-24 sm:pb-12 sm:pt-0 lg:pb-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          {/* Signature label */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-4 sm:mb-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-400 backdrop-blur-sm sm:px-4 sm:py-1.5 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
              {tag || "Ultra Shine Build"}
            </span>
          </motion.div>

          {/* Car name */}
          <motion.h1
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={slowTransition}
            className="font-display text-4xl font-bold text-white sm:text-6xl lg:text-8xl xl:text-9xl"
          >
            {displayTitle}
          </motion.h1>

          {/* Subtitle */}
          {(subtitle || !title) && (
            <motion.p
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              transition={{ ...smoothTransition, delay: 0.3 }}
              className="mt-2 text-base text-charcoal-200 sm:mt-3 sm:text-xl lg:text-2xl"
            >
              {subtitle || "Audi A5 Performance Sculpture"}
            </motion.p>
          )}

          {/* Stat badges */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="mt-6 flex flex-wrap gap-2 sm:mt-10 sm:gap-3 lg:gap-4"
          >
            {displayStats.map((stat) => (
              <motion.div
                key={stat.label}
                variants={staggerItem}
                transition={smoothTransition}
                className="group flex flex-col items-center rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur-md transition-colors duration-300 hover:border-brand-500/30 hover:bg-brand-500/5 sm:rounded-2xl sm:px-5 sm:py-4 lg:px-6"
              >
                <span className="font-mono text-lg font-bold text-white sm:text-2xl lg:text-3xl">
                  {stat.value}
                  <span className="text-[10px] font-semibold text-brand-400 sm:text-sm lg:text-base">
                    {stat.unit}
                  </span>
                </span>
                <span className="mt-0.5 text-[10px] text-charcoal-300 sm:mt-1 sm:text-xs">
                  {stat.label}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2"
        >
          <span className="text-xs uppercase tracking-widest text-charcoal-300">
            Scroll
          </span>
          <ChevronDown className="h-5 w-5 text-brand-400" />
        </motion.div>
      </motion.div>
    </section>
  );
}
