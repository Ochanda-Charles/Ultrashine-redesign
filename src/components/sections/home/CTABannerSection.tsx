"use client";

import { motion } from "framer-motion";
import { MessageCircle, Phone } from "lucide-react";
import { contactInfo } from "@/data/site-data";
import { buttonStyles } from "@/components/ui/Button";
import { fadeInUp, smoothTransition, viewportOnce } from "@/lib/animations";

export function CTABannerSection() {
  const whatsapp = contactInfo.socials.find((s) => s.platform === "WhatsApp");

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-charcoal-900 via-charcoal-800 to-charcoal-900 py-24 lg:py-32">
      {/* Decorative gradient orbs */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-80 w-80 rounded-full bg-gold-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-gold-500/5 blur-3xl" />

      <motion.div
        variants={fadeInUp}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        transition={smoothTransition}
        className="relative z-10 mx-auto max-w-3xl px-6 text-center"
      >
        <h2 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
          Ready to Transform{" "}
          <span className="text-gold-400">Your Vehicle?</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-charcoal-300">
          Get in touch today for a free consultation. We&apos;ll create a custom
          detailing plan tailored to your vehicle&apos;s needs.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href={whatsapp?.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({ variant: "whatsapp", size: "lg" })}
          >
            <MessageCircle className="h-5 w-5" />
            WhatsApp Us
          </a>
          <a
            href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
            className={buttonStyles({ variant: "outline", size: "lg" })}
          >
            <Phone className="h-5 w-5" />
            {contactInfo.phone}
          </a>
        </div>
      </motion.div>
    </section>
  );
}
