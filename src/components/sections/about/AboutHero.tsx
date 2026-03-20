"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface AboutHeroProps {
  label?: string;
  title?: string;
  description?: string;
  imageUrl?: string;
}

export function AboutHero({ label, title, description, imageUrl }: AboutHeroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

  const heroLabel = label || "Our Story";
  const heroTitle = title || "About Ultra Shine Auto";
  const heroDescription =
    description ||
    "East Africa's premier auto detailing studio, transforming vehicles to showroom perfection since 2018.";

  return (
    <section ref={ref} className="relative flex min-h-[40vh] items-center overflow-hidden sm:min-h-[50vh] md:min-h-[60vh] lg:min-h-[70vh]">
      {/* Parallax background */}
      <motion.div
        style={{ y }}
        className="absolute inset-0 -z-10"
      >
        <div
          className="h-full w-full bg-cover bg-top"
          style={{ backgroundImage: `url('${imageUrl || "/images/about-hero.jpg"}')` }}
        />
      </motion.div>

      {/* Dark overlay */}
      <div className="pointer-events-none absolute inset-0 bg-charcoal-900/70" />

      {/* Noise texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:py-32">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-4 text-sm font-semibold uppercase tracking-widest text-brand-400"
        >
          {heroLabel}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-3xl font-bold text-white sm:text-4xl md:text-5xl lg:text-6xl"
        >
          {heroTitle}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.7 }}
          className="mx-auto mt-4 max-w-2xl text-base text-charcoal-200 sm:mt-6 sm:text-lg"
        >
          {heroDescription}
        </motion.p>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 h-24 w-full bg-gradient-to-t from-charcoal-900 to-transparent" />
    </section>
  );
}
