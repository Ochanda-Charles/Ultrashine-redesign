"use client";

import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { awards } from "@/data/site-data";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { staggerContainer, staggerItem, smoothTransition, viewportOnce } from "@/lib/animations";

export function AwardsSection() {
  return (
    <section className="bg-cream-50/[0.03] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          label="Recognition"
          title="Awards & Certifications"
          subtitle="Our commitment to excellence has been recognized by leading automotive and business organizations."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {awards.map((award) => (
            <motion.div
              key={award.title}
              variants={staggerItem}
              transition={smoothTransition}
              className="group relative rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/30 hover:shadow-xl hover:shadow-gold-500/5"
            >
              {/* Year badge */}
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-gold-500/10 px-3 py-1">
                <span className="font-mono text-sm font-bold text-gold-400">
                  <AnimatedCounter target={award.year} />
                </span>
              </div>

              <Trophy className="mb-3 h-7 w-7 text-gold-400" strokeWidth={1.5} />
              <h3 className="mb-1 font-display text-lg font-bold text-white">
                {award.title}
              </h3>
              <p className="text-sm font-medium text-gold-400/80">
                {award.organization}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-400">
                {award.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
