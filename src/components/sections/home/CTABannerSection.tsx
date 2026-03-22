"use client";

import { motion } from "framer-motion";
import { MessageCircle, Phone } from "lucide-react";
import { buttonStyles } from "@/components/ui/Button";
import { fadeInUp, smoothTransition, viewportOnce } from "@/lib/animations";
import { WHATSAPP_NUMBER, PHONE, WHATSAPP_MESSAGE } from "@/lib/constants";
import { buildWhatsAppURL, trackAction } from "@/lib/tracking";

interface CTABannerProps {
  heading?: string;
  description?: string;
  whatsappNumber?: string;
  phone?: string;
}

export function CTABannerSection({ heading, description, whatsappNumber, phone }: CTABannerProps) {
  const ctaHeading = heading || "Ready to Transform Your Vehicle?";
  const ctaDescription =
    description ||
    "Get in touch today for a free consultation. We'll create a custom detailing plan tailored to your vehicle's needs.";
  const waUrl = buildWhatsAppURL(whatsappNumber || WHATSAPP_NUMBER, WHATSAPP_MESSAGE, "homepage-cta");
  const phoneNumber = phone || PHONE;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-charcoal-900 via-charcoal-800 to-charcoal-900 py-20 sm:py-24 lg:py-32">
      {/* Decorative gradient orbs */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-80 w-80 rounded-full bg-brand-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-brand-500/5 blur-3xl" />

      <motion.div
        variants={fadeInUp}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        transition={smoothTransition}
        className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6"
      >
        <h2 className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl">
          {ctaHeading}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-charcoal-300">
          {ctaDescription}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({ variant: "whatsapp", size: "lg" })}
            onClick={() => trackAction("whatsapp_click", "homepage", "cta-banner")}
          >
            <MessageCircle className="h-5 w-5" />
            WhatsApp Us
          </a>
          <a
            href={`tel:${phoneNumber.replace(/\s/g, "")}`}
            className={buttonStyles({ variant: "outline", size: "lg" })}
            onClick={() => trackAction("phone_click", "homepage", "cta-banner")}
          >
            <Phone className="h-5 w-5" />
            {phoneNumber}
          </a>
        </div>
      </motion.div>
    </section>
  );
}
