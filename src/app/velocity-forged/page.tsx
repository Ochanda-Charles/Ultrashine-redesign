"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { MessageCircle, Atom, Crosshair, Cog, Paintbrush } from "lucide-react";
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
import { velocityWheels, contactInfo } from "@/data/site-data";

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

const galleryImages = Array.from({ length: 9 }, (_, i) => ({
  src: `/images/velocity/vf${i + 1}.jpg`,
  alt: `Velocity Forged wheel on car — angle ${i + 1}`,
}));

export default function VelocityForgedPage() {
  const whatsappUrl = contactInfo.socials.find(
    (s) => s.platform === "WhatsApp"
  )?.url;

  return (
    <main>
      {/* Hero */}
      <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal-900 via-charcoal-800 to-charcoal-900" />
        {/* Decorative radial */}
        <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-500/5 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-4xl px-6 pt-32 text-center lg:pt-40">
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-400 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
              Exclusive Partner
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={slowTransition}
            className="font-display text-5xl font-bold text-white sm:text-6xl lg:text-7xl"
          >
            Velocity <span className="text-gold-400">Forged</span>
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
        </div>
      </section>

      {/* Wheel Collections */}
      <section className="py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mb-16 text-center"
          >
            <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400">
              Collections
            </span>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Choose Your <span className="text-gold-400">Wheels</span>
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {velocityWheels.map((wheel) => (
              <motion.div
                key={wheel.id}
                variants={staggerItem}
                transition={smoothTransition}
                className="group overflow-hidden rounded-2xl border border-charcoal-700 bg-charcoal-800 transition-colors duration-300 hover:border-gold-500/30"
              >
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-charcoal-700">
                  <Image
                    src={wheel.image}
                    alt={wheel.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-800 via-transparent to-transparent" />
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="font-display text-xl font-bold text-white">
                    {wheel.name}
                  </h3>
                  <p className="mt-1 text-sm text-gold-400">{wheel.tagline}</p>

                  {/* Specs */}
                  <div className="mt-4 space-y-2">
                    {wheel.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-charcoal-400">{spec.label}</span>
                        <span className="font-medium text-white">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* CTA */}
                  <a
                    href={whatsappUrl}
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

      {/* Engineering Section */}
      <section className="bg-charcoal-800/50 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mb-16 text-center"
          >
            <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400">
              Engineering
            </span>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Built Without <span className="text-gold-400">Compromise</span>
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
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {engineeringFeatures.map((feature) => (
              <motion.div
                key={feature.title}
                variants={staggerItem}
                transition={smoothTransition}
                className="group rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6 transition-colors duration-300 hover:border-gold-500/30"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gold-500/10 text-gold-400 transition-colors group-hover:bg-gold-500/20">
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
      <section className="py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mb-12 text-center"
          >
            <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400">
              In the Wild
            </span>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              On the <span className="text-gold-400">Road</span>
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3"
          >
            {galleryImages.map((img, i) => (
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
                <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 transition-colors duration-300 group-hover:ring-gold-500/30" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Enquiry CTA */}
      <section className="bg-charcoal-800/50 py-24 lg:py-32">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mx-auto mb-8 h-px w-16 bg-gradient-to-r from-transparent via-gold-400 to-transparent"
          />

          <motion.span
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={smoothTransition}
            className="mb-4 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400"
          >
            Ready to Upgrade?
          </motion.span>

          <motion.h2
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            transition={{ ...smoothTransition, delay: 0.1 }}
            className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
          >
            Your Perfect <span className="text-gold-400">Wheels</span> Await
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
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles({ variant: "whatsapp", size: "lg" })}
            >
              <MessageCircle className="h-5 w-5" />
              Enquire on WhatsApp
            </a>
            <a
              href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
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
