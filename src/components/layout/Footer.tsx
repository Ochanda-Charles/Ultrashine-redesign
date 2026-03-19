import Link from "next/link";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Instagram,
  Facebook,
  MessageCircle,
} from "lucide-react";
import {
  SITE_DESCRIPTION,
  PHONE,
  EMAIL,
  ADDRESS,
  INSTAGRAM_URL,
  FACEBOOK_URL,
  WHATSAPP_NUMBER,
  BUSINESS_HOURS,
} from "@/lib/constants";
import type { SanityBusinessHour } from "@/sanity/lib/types";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Gallery", href: "/gallery" },
  { label: "Builds", href: "/builds" },
  { label: "Contact", href: "/contact" },
  { label: "Velocity Forged", href: "/velocity-forged" },
];

interface FooterProps {
  phone?: string;
  email?: string;
  address?: string;
  whatsappNumber?: string;
  businessHours?: SanityBusinessHour[];
  socialLinks?: {
    instagram?: string;
    tiktok?: string;
    facebook?: string;
    youtube?: string;
  };
  siteDescription?: string;
}

export function Footer({
  phone: cmsPhone,
  email: cmsEmail,
  address: cmsAddress,
  whatsappNumber: cmsWhatsapp,
  businessHours: cmsHours,
  socialLinks: cmsSocial,
  siteDescription: cmsDescription,
}: FooterProps) {
  const phone = cmsPhone || PHONE;
  const email = cmsEmail || EMAIL;
  const address = cmsAddress || ADDRESS;
  const whatsappUrl = `https://wa.me/${cmsWhatsapp || WHATSAPP_NUMBER}`;
  const description = cmsDescription || SITE_DESCRIPTION;
  const hours =
    cmsHours && cmsHours.length > 0
      ? cmsHours
      : BUSINESS_HOURS.map((h) => ({ day: h.day, time: h.time }));

  const socials = [
    { platform: "Instagram", url: cmsSocial?.instagram || INSTAGRAM_URL, Icon: Instagram },
    { platform: "Facebook", url: cmsSocial?.facebook || FACEBOOK_URL, Icon: Facebook },
    { platform: "WhatsApp", url: whatsappUrl, Icon: MessageCircle },
  ];

  return (
    <footer className="border-t border-brand-500/30 bg-charcoal-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-12 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="font-display text-2xl font-bold text-white"
            >
              Ultra<span className="text-brand-400">shine</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-300">
              {description}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Quick Links</h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-charcoal-300 transition-colors hover:text-brand-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Pages */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Explore</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/blog" className="text-sm text-charcoal-300 transition-colors hover:text-brand-400">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/velocity-forged" className="text-sm text-charcoal-300 transition-colors hover:text-brand-400">
                  Velocity Forged
                </Link>
              </li>
              <li>
                <Link href="/builds" className="text-sm text-charcoal-300 transition-colors hover:text-brand-400">
                  Signature Builds
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="text-sm text-charcoal-300 transition-colors hover:text-brand-400">
                  Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-charcoal-300">
                <Phone size={16} className="mt-0.5 shrink-0 text-brand-400" />
                <a
                  href={`tel:${phone.replace(/\s/g, "")}`}
                  className="transition-colors hover:text-brand-400"
                >
                  {phone}
                </a>
              </li>
              <li className="flex items-start gap-2 text-sm text-charcoal-300">
                <Mail size={16} className="mt-0.5 shrink-0 text-brand-400" />
                <a
                  href={`mailto:${email}`}
                  className="transition-colors hover:text-brand-400"
                >
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-2 text-sm text-charcoal-300">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-400" />
                <span>{address}</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-charcoal-300">
                <Clock size={16} className="mt-0.5 shrink-0 text-brand-400" />
                <div>
                  {hours.map((h) => (
                    <p key={h.day}>
                      {h.day}: {h.time}
                    </p>
                  ))}
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Social icons + Copyright */}
        <div className="mt-10 flex flex-col items-center gap-6 border-t border-charcoal-700 pt-8 sm:mt-12 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-4">
            {socials.map(({ platform, url, Icon }) =>
              url ? (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg p-2 text-charcoal-400 transition-colors hover:bg-white/5 hover:text-brand-400"
                  aria-label={platform}
                >
                  <Icon size={20} />
                </a>
              ) : null
            )}
          </div>
          <p className="text-sm text-charcoal-400">
            &copy; {new Date().getFullYear()} Ultrashine Auto. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
