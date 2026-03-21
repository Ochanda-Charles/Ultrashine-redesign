"use client";

import { motion } from "framer-motion";

interface ServicesHeroProps {
  label?: string;
  title?: string;
  description?: string;
  imageUrl?: string;
}

export function ServicesHero({ label, title, description, imageUrl }: ServicesHeroProps) {
  const heroLabel = label || "What We Offer";
  const heroTitle = title || "Our Services";
  const heroDescription =
    description ||
    "From paint correction to full-body wraps, we offer a complete suite of premium auto detailing and protection services — each delivered with meticulous care.";

  return (
    <section className="relative flex min-h-[40vh] items-center overflow-hidden bg-charcoal-900 sm:min-h-[50vh] md:min-h-[60vh]">
      {/* Background image (if provided) */}
      {imageUrl && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${imageUrl}')` }}
          />
          <div className="absolute inset-0 bg-charcoal-900/70" />
        </>
      )}

      {/* Noise texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* Background watermark (hidden when image present) */}
      {!imageUrl && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <span className="whitespace-nowrap font-display text-[10rem] font-bold uppercase leading-none text-white opacity-[0.02] sm:text-[14rem] lg:text-[18rem]">
            SERVICES
          </span>
        </div>
      )}

      {/* Decorative gradient orbs */}
      {!imageUrl && (
        <>
          <div className="pointer-events-none absolute -left-40 top-1/4 h-80 w-80 rounded-full bg-brand-500/5 blur-3xl" />
          <div className="pointer-events-none absolute -right-40 bottom-1/4 h-80 w-80 rounded-full bg-brand-500/5 blur-3xl" />
        </>
      )}

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:py-32">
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
          className="mx-auto mt-6 max-w-2xl text-base text-charcoal-300 sm:text-lg"
        >
          {heroDescription}
        </motion.p>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 h-24 w-full bg-gradient-to-t from-charcoal-900 to-transparent" />
    </section>
  );
}
