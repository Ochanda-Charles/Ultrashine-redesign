"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER, WHATSAPP_MESSAGE } from "@/lib/constants";
import { buildWhatsAppURL, trackAction } from "@/lib/tracking";

interface FloatingWhatsAppProps {
  whatsappNumber?: string;
  whatsappMessage?: string;
}

export function FloatingWhatsApp({ whatsappNumber, whatsappMessage }: FloatingWhatsAppProps) {
  const number = whatsappNumber || WHATSAPP_NUMBER;
  const message = whatsappMessage || WHATSAPP_MESSAGE;
  const href = buildWhatsAppURL(number, message, "floating");

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      onClick={() => trackAction("whatsapp_click", "floating")}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.5, type: "spring", stiffness: 200, damping: 20 }}
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg shadow-whatsapp/30 transition-transform hover:scale-110 hover:shadow-xl hover:shadow-whatsapp/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-whatsapp focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal-900"
    >
      <MessageCircle className="h-6 w-6" />
    </motion.a>
  );
}
