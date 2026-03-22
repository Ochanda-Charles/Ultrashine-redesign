"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { MessageCircle, Instagram, Phone } from "lucide-react";
import {
  fadeInUp,
  staggerContainer,
  staggerItem,
  smoothTransition,
  viewportOnce,
} from "@/lib/animations";
import { WHATSAPP_NUMBER, WHATSAPP_MESSAGE, PHONE, INSTAGRAM_URL } from "@/lib/constants";
import { buildWhatsAppURL, trackAction } from "@/lib/tracking";

export function BuildCTA() {
  return (
    <section className="py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        {/* Decorative line */}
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
          <span className="text-brand-400">Your Build</span>?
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
            href={buildWhatsAppURL(WHATSAPP_NUMBER, WHATSAPP_MESSAGE, "builds")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-whatsapp/20 transition-colors hover:bg-whatsapp-dark"
            onClick={() => trackAction("whatsapp_click", "builds")}
          >
            <MessageCircle className="h-5 w-5" />
            Chat on WhatsApp
          </motion.a>

          <motion.a
            variants={staggerItem}
            transition={smoothTransition}
            href={`tel:${PHONE.replace(/\s/g, "")}`}
            className="inline-flex items-center gap-2 rounded-full border border-charcoal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 hover:border-brand-500"
            onClick={() => trackAction("phone_click", "builds")}
          >
            <Phone className="h-5 w-5" />
            Call Us
          </motion.a>

          <motion.a
            variants={staggerItem}
            transition={smoothTransition}
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-charcoal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 hover:border-brand-500"
          >
            <Instagram className="h-5 w-5" />
            @ultrashineauto
          </motion.a>
        </motion.div>

        {/* Internal links */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          transition={{ ...smoothTransition, delay: 0.3 }}
          className="mt-8 flex flex-wrap justify-center gap-4"
        >
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-full border border-charcoal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 hover:border-brand-500"
          >
            Explore Our Services
          </Link>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 rounded-full border border-charcoal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 hover:border-brand-500"
          >
            View Detailing Gallery
          </Link>
          <Link
            href="/velocity-forged"
            className="inline-flex items-center gap-2 rounded-full border border-charcoal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 hover:border-brand-500"
          >
            Shop Velocity Forged Wheels
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
