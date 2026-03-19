"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { MessageCircle, Atom, Crosshair, Cog, Paintbrush, Sparkles } from "lucide-react";
import { buttonStyles } from "@/components/ui/Button";
import {
  fadeIn,
  fadeInUp,
  staggerContainer,
  staggerItem,
  smoothTransition,
  slowTransition,
  viewportOnce,
} from "@/lib/animations";
import { WHATSAPP_URL, PHONE } from "@/lib/constants";
import { urlFor } from "@/sanity/lib/image";
import type { SanityWheelProduct } from "@/sanity/lib/types";
import Link from "next/link";

const engineeringFeatures = [
  {
    icon: <Atom className="h-6 w-6" />,
    title: "Aerospace Aluminum",
    description:
      "6061-T6 aerospace-grade aluminum alloy — the same material trusted by the aviation industry for its strength-to-weight ratio.",
  },
  {
    icon: <Crosshair className="h-6 w-6" />,
    title: "Precision Forging",
    description:
      "10,000-ton forging press compresses each blank into a near-net shape, aligning grain structure for maximum structural integrity.",
  },
  {
    icon: <Cog className="h-6 w-6" />,
    title: "CNC Machining",
    description:
      "5-axis CNC machining to tolerances of 0.01mm — every spoke, lip, and mounting surface is cut with surgical precision.",
  },
  {
    icon: <Paintbrush className="h-6 w-6" />,
    title: "Custom Finishes",
    description:
      "From brushed titanium to high-gloss black chrome — each wheel is finished by hand with multi-stage coating and quality inspection.",
  },
];

const fallbackGallery = Array.from({ length: 9 }, (_, i) => ({
  src: `/images/velocity/vf${i + 1}.jpg`,
  alt: `Velocity Forged wheel on car — angle ${i + 1}`,
}));

interface Props {
  wheels: SanityWheelProduct[];
  heroImageUrl?: string;
  galleryImageUrls?: string[];
}

export function VelocityForgedClient({ wheels, heroImageUrl, galleryImageUrls = [] }: Props) {
  return (
    <main>
      {/* Hero */}
      <section className="relative flex min-h-[40vh] items-center justify-center overflow-hidden sm:min-h-[50vh] md:min-h-[60vh] lg:min-h-[70vh]">
        {heroImageUrl ? (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url('${heroImageUrl}')` }}
            />
            <div className="absolute inset-0 bg-charcoal-900/70" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-b from-charcoal-900 via-charcoal-800 to-charcoal-900" />
            <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/5 blur-3xl" />
          </>
        )}

        <div className="relative z-10 mx-auto max-w-4xl px-4 pt-12 text-center sm:px-6 sm:pt-16 lg:pt-20">
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-brand-400 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
              Exclusive Partner
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={slowTransition}
            className="font-display text-4xl font-bold text-white sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Velocity <span className="text-brand-400">Forged</span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.3 }}
            className="mx-auto mt-4 max-w-2xl text-lg text-charcoal-200 lg:text-xl"
          >
            World-Class Premium Bespoke Performance Wheels
          </motion.p>

          <motion.p
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.4 }}
            className="mx-auto mt-3 max-w-xl text-charcoal-400"
          >
            Forged from aerospace-grade aluminum, precision-machined to
            tolerances of 0.01mm, and finished by hand. Available exclusively
            through Ultrashine Auto in East Africa.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.5 }}
            className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles({ variant: "primary", size: "lg" })}
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Order Now
            </a>
            <Link
              href="/velocity-forged/preview"
              className="flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-6 py-3 text-sm font-bold text-purple-300 backdrop-blur-sm transition-all hover:border-purple-400/50 hover:bg-purple-500/20 hover:text-white sm:text-base"
            >
              <Sparkles className="h-5 w-5" />
              Preview on Your Car
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Wheel Collections */}
      <section className="py-20 sm:py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mb-10 text-center sm:mb-16"
          >
            <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-brand-400">
              Collections
            </span>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl">
              Choose Your <span className="text-brand-400">Wheels</span>
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {wheels.map((wheel) => (
              <motion.div
                key={wheel._id}
                variants={staggerItem}
                transition={smoothTransition}
                className="group overflow-hidden rounded-2xl border border-charcoal-700 bg-charcoal-800 transition-colors duration-300 hover:border-brand-500/30"
              >
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-charcoal-700">
                  {wheel.image ? (
                    <Image
                      src={urlFor(wheel.image).width(600).height(600).url()}
                      alt={wheel.model}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-charcoal-700">
                      <span className="text-charcoal-500">No image</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-800 via-transparent to-transparent" />
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="font-display text-xl font-bold text-white">
                    {wheel.model}
                  </h3>
                  {wheel.description && (
                    <p className="mt-1 text-sm text-brand-400">
                      {wheel.description}
                    </p>
                  )}

                  {/* Specs */}
                  {wheel.specs && wheel.specs.length > 0 && (
                    <ul className="mt-4 space-y-1.5">
                      {wheel.specs.map((spec, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-2 text-sm text-charcoal-300"
                        >
                          <span className="h-1 w-1 flex-shrink-0 rounded-full bg-brand-400" />
                          {spec}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* CTA */}
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-6 w-full ${buttonStyles({ variant: "outline", size: "sm" })}`}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Enquire Now
                  </a>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Preview CTA */}
      <section className="relative flex min-h-[60vh] items-center justify-center overflow-hidden border-y border-charcoal-800/40 bg-gradient-to-br from-[#0b0f18] via-[#12162a] to-[#0b0f18] py-20 sm:min-h-[65vh] sm:py-28 lg:py-36">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/10 blur-[120px]" />
          <div className="absolute left-1/3 top-1/3 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/8 blur-[100px]" />
        </div>

        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          transition={smoothTransition}
          className="relative z-10 mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 text-center sm:gap-8 sm:px-6"
        >
          <div className="flex items-center gap-2.5 rounded-full border border-purple-500/20 bg-purple-500/10 px-4 py-2">
            <Sparkles className="h-5 w-5 text-purple-400" />
            <span className="text-sm font-semibold uppercase tracking-widest text-purple-400">
              AI-Powered Preview
            </span>
          </div>
          <h3 className="font-display text-3xl font-bold text-white sm:text-4xl md:text-5xl lg:text-6xl">
            See Them on <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">Your Car</span>
          </h3>
          <p className="max-w-2xl text-base leading-relaxed text-charcoal-300 sm:text-lg md:text-xl">
            Upload a photo of your vehicle and let AI show you exactly how our Velocity Forged wheels will look — before you commit.
          </p>
          <Link
            href="/velocity-forged/preview"
            className="mt-2 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-brand-500 to-purple-600 px-8 py-4 text-base font-bold text-white shadow-2xl shadow-purple-500/20 transition-all hover:scale-105 hover:from-brand-400 hover:to-purple-500 sm:px-10 sm:py-5 sm:text-lg"
          >
            <Sparkles className="h-5 w-5" />
            Preview Wheels on Your Car
          </Link>
        </motion.div>
      </section>

      {/* Engineering Section */}
      <section className="bg-charcoal-800/50 py-20 sm:py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mb-10 text-center sm:mb-16"
          >
            <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-brand-400">
              Engineering
            </span>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl">
              Built Without <span className="text-brand-400">Compromise</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-charcoal-300">
              Every Velocity Forged wheel undergoes a multi-stage manufacturing
              process that prioritizes strength, weight savings, and finish
              quality.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
          >
            {engineeringFeatures.map((feature) => (
              <motion.div
                key={feature.title}
                variants={staggerItem}
                transition={smoothTransition}
                className="group rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6 transition-colors duration-300 hover:border-brand-500/30"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 transition-colors group-hover:bg-brand-500/20">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-300">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-20 sm:py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mb-8 text-center sm:mb-12"
          >
            <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-brand-400">
              In the Wild
            </span>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl">
              On the <span className="text-brand-400">Road</span>
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3"
          >
            {(galleryImageUrls.length > 0
              ? galleryImageUrls.map((url, i) => ({ src: url, alt: `Velocity Forged wheel on car — angle ${i + 1}` }))
              : fallbackGallery
            ).map((img, i) => (
              <motion.div
                key={i}
                variants={staggerItem}
                transition={smoothTransition}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 transition-colors duration-300 group-hover:ring-brand-500/30" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Enquiry CTA */}
      <section className="bg-charcoal-800/50 py-20 sm:py-24 lg:py-32">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mx-auto mb-8 h-px w-16 bg-gradient-to-r from-transparent via-brand-400 to-transparent"
          />

          <motion.span
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mb-4 inline-block text-sm font-semibold uppercase tracking-widest text-brand-400"
          >
            Ready to Upgrade?
          </motion.span>

          <motion.h2
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={{ ...smoothTransition, delay: 0.1 }}
            className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl"
          >
            Your Perfect <span className="text-brand-400">Wheels</span> Await
          </motion.h2>

          <motion.p
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={{ ...smoothTransition, delay: 0.2 }}
            className="mx-auto mt-4 max-w-xl text-lg text-charcoal-300"
          >
            Every set is made to order with your exact fitment, offset, and
            finish. Contact us to start your wheel consultation.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={{ ...smoothTransition, delay: 0.3 }}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles({ variant: "whatsapp", size: "lg" })}
            >
              <MessageCircle className="h-5 w-5" />
              Enquire on WhatsApp
            </a>
            <a
              href={`tel:${PHONE.replace(/\s/g, "")}`}
              className={buttonStyles({ variant: "outline", size: "lg" })}
            >
              Call for a Quote
            </a>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
