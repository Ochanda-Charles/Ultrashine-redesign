"use client";

import { Phone, Mail, MessageCircle } from "lucide-react";
import { trackAction } from "@/lib/tracking";

interface FooterContactLinksProps {
  phone: string;
  email: string;
  whatsappUrl: string;
}

export function FooterContactLinks({ phone, email, whatsappUrl }: FooterContactLinksProps) {
  return (
    <>
      <li className="flex items-start gap-2 text-sm text-charcoal-300">
        <Phone size={16} className="mt-0.5 shrink-0 text-brand-400" />
        <a
          href={`tel:${phone.replace(/\s/g, "")}`}
          className="transition-colors hover:text-brand-400"
          onClick={() => trackAction("phone_click", "footer")}
        >
          {phone}
        </a>
      </li>
      <li className="flex items-start gap-2 text-sm text-charcoal-300">
        <Mail size={16} className="mt-0.5 shrink-0 text-brand-400" />
        <a
          href={`mailto:${email}`}
          className="transition-colors hover:text-brand-400"
          onClick={() => trackAction("email_click", "footer")}
        >
          {email}
        </a>
      </li>
    </>
  );
}

interface FooterSocialWhatsAppProps {
  url: string;
}

export function FooterSocialWhatsApp({ url }: FooterSocialWhatsAppProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-lg p-2 text-charcoal-400 transition-colors hover:bg-white/5 hover:text-brand-400"
      aria-label="WhatsApp"
      onClick={() => trackAction("whatsapp_click", "footer")}
    >
      <MessageCircle size={20} />
    </a>
  );
}
