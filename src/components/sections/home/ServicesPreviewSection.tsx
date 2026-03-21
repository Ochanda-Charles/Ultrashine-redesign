"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonStyles } from "@/components/ui/Button";
import { staggerContainer, staggerItem, smoothTransition, viewportOnce } from "@/lib/animations";
import { urlFor } from "@/sanity/lib/image";
import type { SanityService } from "@/sanity/lib/types";

interface Props {
  services: SanityService[]
  sectionLabel?: string
  sectionTitle?: string
  sectionSubtitle?: string
}

export function ServicesPreviewSection({ services, sectionLabel, sectionTitle, sectionSubtitle }: Props) {
  const previewServices = services.slice(0, 3);

  return (
    <section className="bg-charcoal-800/50 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          label={sectionLabel || "Our Services"}
          title={sectionTitle || "What We Do Best"}
          subtitle={sectionSubtitle || "From paint correction to full-body PPF wraps, we offer a complete suite of premium auto detailing services."}
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
        >
          {previewServices.map((service, i) => (
            <motion.div
              key={service._id}
              variants={staggerItem}
              transition={smoothTransition}
              className="group relative overflow-hidden rounded-2xl"
            >
              <div className="relative h-64 overflow-hidden sm:h-80">
                {service.image ? (
                  <Image
                    src={urlFor(service.image).width(600).height(320).url()}
                    alt={`${service.title} — premium auto detailing service in Nairobi`}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="h-full w-full bg-charcoal-700" />
                )}
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/40 to-transparent" />
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-6">
                <span className="mb-1 inline-block text-xs font-semibold uppercase tracking-widest text-brand-400">
                  {service.title}
                </span>
                <h3 className="font-display text-xl font-bold text-white">
                  {service.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-charcoal-300">
                  {service.description}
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
