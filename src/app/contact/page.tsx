"use client";

import { motion } from "framer-motion";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Instagram,
  Facebook,
} from "lucide-react";
import { buttonStyles } from "@/components/ui/Button";
import {
  fadeInUp,
  fadeInLeft,
  fadeInRight,
  staggerContainer,
  staggerItem,
  smoothTransition,
  viewportOnce,
} from "@/lib/animations";
import { contactInfo } from "@/data/site-data";

const contactCards = [
  {
    icon: <Phone className="h-5 w-5" />,
    label: "Phone",
    value: contactInfo.phone,
    href: `tel:${contactInfo.phone.replace(/\s/g, "")}`,
  },
  {
    icon: <Mail className="h-5 w-5" />,
    label: "Email",
    value: contactInfo.email,
    href: `mailto:${contactInfo.email}`,
  },
  {
    icon: <MapPin className="h-5 w-5" />,
    label: "Location",
    value: `Rangwe Rd, ${contactInfo.city}, ${contactInfo.country}`,
    href: contactInfo.googleMapsUrl,
  },
  {
    icon: <Clock className="h-5 w-5" />,
    label: "Hours",
    value: contactInfo.hours[0].time,
    subValue: `${contactInfo.hours[0].day}`,
    href: undefined,
  },
];

const socialLinks = [
  {
    icon: <Instagram className="h-5 w-5" />,
    ...contactInfo.socials.find((s) => s.platform === "Instagram")!,
  },
  {
    icon: <Facebook className="h-5 w-5" />,
    ...contactInfo.socials.find((s) => s.platform === "Facebook")!,
  },
];

export default function ContactPage() {
  const whatsappUrl = contactInfo.socials.find(
    (s) => s.platform === "WhatsApp"
  )?.url;

  return (
    <main>
      {/* Hero */}
      <section className="pb-12 pt-32 lg:pt-40">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <motion.span
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={smoothTransition}
            className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400"
          >
            Get In Touch
          </motion.span>
          <motion.h1
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.1 }}
            className="font-display text-4xl font-bold text-white sm:text-5xl lg:text-6xl"
          >
            Contact <span className="text-gold-400">Us</span>
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.2 }}
            className="mx-auto mt-4 max-w-xl text-lg text-charcoal-300"
          >
            Ready to transform your vehicle? Reach out to us via WhatsApp for
            the fastest response, or use any of the channels below.
          </motion.p>
        </div>
      </section>

      {/* WhatsApp CTA */}
      <section className="pb-16">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ ...smoothTransition, delay: 0.3 }}
            className="flex justify-center"
          >
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonStyles({ variant: "whatsapp", size: "lg" })} text-lg`}
            >
              <MessageCircle className="h-6 w-6" />
              Chat on WhatsApp
            </a>
          </motion.div>
        </div>
      </section>

      {/* Contact Cards + Map */}
      <section className="py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            {/* Left — Contact info */}
            <motion.div
              variants={fadeInLeft}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              transition={smoothTransition}
            >
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={viewportOnce}
                className="grid gap-4 sm:grid-cols-2"
              >
                {contactCards.map((card) => (
                  <motion.div
                    key={card.label}
                    variants={staggerItem}
                    transition={smoothTransition}
                    className="group rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6 transition-colors duration-200 hover:border-gold-500/30"
                  >
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/10 text-gold-400 transition-colors group-hover:bg-gold-500/20">
                      {card.icon}
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                      {card.label}
                    </p>
                    {card.href ? (
                      <a
                        href={card.href}
                        target={card.href.startsWith("http") ? "_blank" : undefined}
                        rel={
                          card.href.startsWith("http")
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className="mt-1 block text-sm font-medium text-white transition-colors hover:text-gold-400"
                      >
                        {card.value}
                      </a>
                    ) : (
                      <p className="mt-1 text-sm font-medium text-white">
                        {card.value}
                      </p>
                    )}
                    {card.subValue && (
                      <p className="mt-0.5 text-xs text-charcoal-400">
                        {card.subValue}
                      </p>
                    )}
                  </motion.div>
                ))}
              </motion.div>

              {/* Business Hours */}
              <div className="mt-8 rounded-2xl border border-charcoal-700 bg-charcoal-800 p-6">
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-400">
                  Business Hours
                </h3>
                <div className="space-y-3">
                  {contactInfo.hours.map((h) => (
                    <div
                      key={h.day}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-charcoal-300">{h.day}</span>
                      <span
                        className={`font-medium ${h.time === "Closed" ? "text-racing-red" : "text-white"}`}
                      >
                        {h.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Social links */}
              <div className="mt-6 flex gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.platform}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-xl border border-charcoal-700 bg-charcoal-800 px-4 py-3 text-sm text-charcoal-300 transition-colors hover:border-gold-500/30 hover:text-white"
                  >
                    {social.icon}
                    {social.label}
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Right — Map */}
            <motion.div
              variants={fadeInRight}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              transition={smoothTransition}
              className="overflow-hidden rounded-2xl border border-charcoal-700"
            >
              <iframe
                title="Ultrashine Auto Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.8175!2d36.8219!3d-1.2921!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sRangwe+Rd%2C+Nairobi!5e0!3m2!1sen!2ske!4v1"
                width="100%"
                height="100%"
                className="min-h-[400px] lg:min-h-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
}
