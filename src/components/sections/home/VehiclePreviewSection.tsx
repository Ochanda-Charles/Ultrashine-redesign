"use client";

import { motion } from "framer-motion";
import { Sparkles, Zap } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PreviewButton } from "@/components/features/VehiclePreview/PreviewButton";
import { fadeInUp, smoothTransition, viewportOnce } from "@/lib/animations";

export function VehiclePreviewSection() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      {/* Noise texture */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.03]">
        <svg className="h-full w-full">
          <filter id="section-noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="4"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#section-noise)" />
        </svg>
      </div>

      {/* Decorative gradient orbs */}
      <div className="pointer-events-none absolute -left-32 top-1/4 h-64 w-64 rounded-full bg-brand-400/[0.06] blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-1/4 h-64 w-64 rounded-full bg-purple-500/[0.04] blur-3xl" />

      <div className="relative mx-auto max-w-4xl px-6 text-center">
        <SectionHeading
          label="AI-Powered Preview"
          title="See Your Vehicle Transformed"
          subtitle="Upload a photo of your car and watch AI transform it — preview paint color changes, vinyl wraps, bodywork repairs, ceramic coating, and more in seconds."
        />

        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          transition={{ ...smoothTransition, delay: 0.2 }}
          className="flex flex-col items-center gap-5"
        >
          <PreviewButton />

          {/* Feature pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-400">
              <Zap className="h-3 w-3" />
              AI Paint &amp; Wraps
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-brand-400/10 px-3 py-1.5 text-xs font-medium text-brand-400">
              <Sparkles className="h-3 w-3" />
              Instant Coating Preview
            </span>
            <span className="rounded-full bg-charcoal-800 px-3 py-1.5 text-xs font-medium text-charcoal-400">
              No sign-up required
            </span>
          </div>

          <p className="text-xs text-charcoal-500">
            Just upload a photo &middot; AI previews take 5–15s &middot;
            Enhancement previews are instant
          </p>
        </motion.div>
      </div>
    </section>
  );
}
