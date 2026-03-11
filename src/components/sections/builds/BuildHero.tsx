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

const stats = [
  { value: "550", unit: "BHP", label: "Peak Power" },
  { value: "750", unit: "NM", label: "Peak Torque" },
  { value: "4.0", unit: "s", label: "0–100 km/h" },
  { value: "7.9", unit: "s", label: "100–200 km/h" },
];

export function BuildHero() {
  const containerRef = useRef<HTMLDivElement>(null);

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
      className="relative h-screen min-h-[700px] overflow-hidden"
    >
      {/* Background image with parallax */}
      <div className="hero-image absolute inset-0 -top-[10%] -bottom-[10%]">
        <Image
          src="/ultrashine_transparent.png"
          alt="Audi A5 B8.5 — Ultrashine Signature Build"
          fill
          priority
          className="object-cover"
        />
      </div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/60 to-charcoal-900/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/70 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col justify-end pb-20 lg:pb-28">
        <div className="mx-auto w-full max-w-7xl px-6">
          {/* Signature label */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-400 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
              Ultra Shine Signature Build
            </span>
          </motion.div>

          {/* Car name */}
          <motion.h1
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={slowTransition}
            className="font-display text-6xl font-bold text-white sm:text-7xl lg:text-8xl xl:text-9xl"
          >
            B8.5<span className="text-gold-400">A5</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.3 }}
            className="mt-3 text-lg text-charcoal-200 sm:text-xl lg:text-2xl"
          >
            Audi A5 Performance Sculpture
          </motion.p>

          {/* Stat badges */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="mt-10 flex flex-wrap gap-3 sm:gap-4"
          >
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                variants={staggerItem}
                transition={smoothTransition}
                className="group flex flex-col items-center rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-md transition-colors duration-300 hover:border-gold-500/30 hover:bg-gold-500/5 sm:px-6"
              >
                <span className="font-mono text-2xl font-bold text-white sm:text-3xl">
                  {stat.value}
                  <span className="text-sm font-semibold text-gold-400 sm:text-base">
                    {stat.unit}
                  </span>
                </span>
                <span className="mt-1 text-xs text-charcoal-300">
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
          <ChevronDown className="h-5 w-5 text-gold-400" />
        </motion.div>
      </motion.div>
    </section>
  );
}
