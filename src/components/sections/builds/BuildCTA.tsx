"use client";

import { motion } from "framer-motion";
import { MessageCircle, Instagram, Phone } from "lucide-react";
import { buttonStyles } from "@/components/ui/Button";
import {
  fadeInUp,
  staggerContainer,
  staggerItem,
  smoothTransition,
  viewportOnce,
} from "@/lib/animations";
import { contactInfo } from "@/data/site-data";

export function BuildCTA() {
  return (
    <section className="py-24 lg:py-32">
      <div className="mx-auto max-w-4xl px-6 text-center">
        {/* Decorative line */}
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
          Your Build Starts Here
        </motion.span>

        <motion.h2
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          transition={{ ...smoothTransition, delay: 0.1 }}
          className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
        >
          Ready to Start{" "}
          <span className="text-gold-400">Your Build</span>?
        </motion.h2>

        <motion.p
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          transition={{ ...smoothTransition, delay: 0.2 }}
          className="mx-auto mt-4 max-w-xl text-lg text-charcoal-300"
        >
          Whether it&apos;s a full performance build, paint protection, or a
          complete transformation — let&apos;s talk about bringing your vision
          to life.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
        >
          <motion.a
            variants={staggerItem}
            transition={smoothTransition}
            href={contactInfo.socials.find((s) => s.platform === "WhatsApp")?.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({ variant: "whatsapp", size: "lg" })}
          >
            <MessageCircle className="h-5 w-5" />
            Chat on WhatsApp
          </motion.a>

          <motion.a
            variants={staggerItem}
            transition={smoothTransition}
            href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
            className={buttonStyles({ variant: "outline", size: "lg" })}
          >
            <Phone className="h-5 w-5" />
            Call Us
          </motion.a>

          <motion.a
            variants={staggerItem}
            transition={smoothTransition}
            href={contactInfo.socials.find((s) => s.platform === "Instagram")?.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({ variant: "ghost", size: "lg" })}
          >
            <Instagram className="h-5 w-5" />
            @ultrashineauto
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
