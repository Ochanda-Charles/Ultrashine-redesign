"use client";

import { motion } from "framer-motion";

export function ServicesHero() {
  return (
    <section className="relative flex min-h-[60vh] items-center overflow-hidden bg-charcoal-900">
      {/* Noise texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* Background watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <span className="whitespace-nowrap font-display text-[10rem] font-bold uppercase leading-none text-white opacity-[0.02] sm:text-[14rem] lg:text-[18rem]">
          SERVICES
        </span>
      </div>

      {/* Decorative gradient orbs */}
      <div className="pointer-events-none absolute -left-40 top-1/4 h-80 w-80 rounded-full bg-gold-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-1/4 h-80 w-80 rounded-full bg-gold-500/5 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-32 text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-4 text-sm font-semibold uppercase tracking-widest text-gold-400"
        >
          What We Offer
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-4xl font-bold text-white sm:text-5xl lg:text-6xl"
        >
          Our <span className="text-gold-400">Services</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.7 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-charcoal-300"
        >
          From paint correction to full-body wraps, we offer a complete suite of
          premium auto detailing and protection services — each delivered with
          meticulous care.
        </motion.p>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 h-24 w-full bg-gradient-to-t from-charcoal-900 to-transparent" />
    </section>
  );
}
