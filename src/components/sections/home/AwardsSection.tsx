"use client";

import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { staggerContainer, staggerItem, smoothTransition, viewportOnce } from "@/lib/animations";
import type { SanityAward } from "@/sanity/lib/types";

interface Props {
  awards: SanityAward[]
  sectionLabel?: string
  sectionTitle?: string
  sectionSubtitle?: string
}

export function AwardsSection({ awards, sectionLabel, sectionTitle, sectionSubtitle }: Props) {
  return (
    <section className="bg-cream-50/[0.03] py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          label={sectionLabel || "Recognition"}
          title={sectionTitle || "Awards & Certifications"}
          subtitle={sectionSubtitle || "Our commitment to excellence has been recognized by leading automotive and business organizations."}
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
        >
          {awards.map((award) => (
            <motion.div
              key={award._id}
              variants={staggerItem}
              transition={smoothTransition}
              className="group relative rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/30 hover:shadow-xl hover:shadow-brand-500/5"
            >
              {/* Year badge */}
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-3 py-1">
                <span className="font-mono text-sm font-bold text-brand-400">
                  {award.year}
                </span>
              </div>

              <Trophy className="mb-3 h-7 w-7 text-brand-400" strokeWidth={1.5} />
              <h3 className="mb-1 font-display text-lg font-bold text-white">
                {award.title}
              </h3>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
