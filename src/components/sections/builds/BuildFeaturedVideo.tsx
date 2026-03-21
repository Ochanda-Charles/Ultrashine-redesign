"use client";

import { motion } from "framer-motion";

interface BuildFeaturedVideoProps {
  videoUrl: string;
  title: string;
}

export function BuildFeaturedVideo({ videoUrl, title }: BuildFeaturedVideoProps) {
  return (
    <section className="relative py-24 md:py-32 bg-charcoal-950 overflow-hidden">
      {/* Background texture */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(231,76,60,0.03),transparent_70%)]" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block text-xs font-mono uppercase tracking-[0.3em] text-brand-500 mb-4">
            Featured Video
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-cream-50">
            {title} in Action
          </h2>
        </motion.div>

        {/* Video embed */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative"
        >
          {/* Decorative frame */}
          <div className="absolute -inset-px rounded-xl bg-gradient-to-b from-brand-500/20 via-transparent to-brand-500/10" />
          <div className="relative aspect-video rounded-xl overflow-hidden bg-charcoal-900 ring-1 ring-white/5">
            <iframe
              src={videoUrl}
              title={`${title} — Featured Video`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
