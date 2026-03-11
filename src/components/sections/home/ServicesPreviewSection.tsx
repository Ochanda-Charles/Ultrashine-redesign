"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { services } from "@/data/site-data";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonStyles } from "@/components/ui/Button";
import { staggerContainer, staggerItem, smoothTransition, viewportOnce } from "@/lib/animations";

// Show 3 highlighted services: Ceramic Coating, PPF, Paint Correction (color swap equivalent)
const previewServices = [
  {
    ...services.find((s) => s.id === "paint-correction")!,
    label: "Color Swap",
  },
  {
    ...services.find((s) => s.id === "paint-protection-film")!,
    label: "PPF",
  },
  {
    ...services.find((s) => s.id === "ceramic-coating")!,
    label: "Ceramic Coating",
  },
];

export function ServicesPreviewSection() {
  return (
    <section className="bg-charcoal-800/50 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          label="Our Services"
          title="What We Do Best"
          subtitle="From paint correction to full-body PPF wraps, we offer a complete suite of premium auto detailing services."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {previewServices.map((service) => (
            <motion.div
              key={service.id}
              variants={staggerItem}
              transition={smoothTransition}
              className="group relative overflow-hidden rounded-2xl"
            >
              <div className="relative h-80 overflow-hidden">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/40 to-transparent" />
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-6">
                <span className="mb-1 inline-block text-xs font-semibold uppercase tracking-widest text-gold-400">
                  {service.label}
                </span>
                <h3 className="font-display text-xl font-bold text-white">
                  {service.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-charcoal-300">
                  {service.tagline}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-12 text-center">
          <Link
            href="/services"
            className={`${buttonStyles({ variant: "outline", size: "lg" })} group`}
          >
            View All Services
            <span className="inline-block transition-transform group-hover:translate-x-1">
              &rarr;
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
