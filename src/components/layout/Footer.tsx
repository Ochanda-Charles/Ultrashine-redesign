import Link from "next/link";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Instagram,
  Facebook,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { siteMetadata, services, contactInfo } from "@/data/site-data";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Gallery", href: "/gallery" },
  { label: "Builds", href: "/builds" },
  { label: "Contact", href: "/contact" },
  { label: "Velocity Forged", href: "/velocity-forged" },
];

function getSocialIcon(platform: string) {
  switch (platform) {
    case "Instagram":
      return Instagram;
    case "Facebook":
      return Facebook;
    case "WhatsApp":
      return MessageCircle;
    default:
      return ExternalLink;
  }
}

export function Footer() {
  return (
    <footer className="border-t border-gold-500/30 bg-charcoal-900">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="font-display text-2xl font-bold text-white"
            >
              Ultra<span className="text-gold-400">shine</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-300">
              {siteMetadata.description}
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
                    className="text-sm text-charcoal-300 transition-colors hover:text-gold-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Services</h3>
            <ul className="space-y-2">
              {services.map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/services#${service.id}`}
                    className="text-sm text-charcoal-300 transition-colors hover:text-gold-400"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-charcoal-300">
                <Phone
                  size={16}
                  className="mt-0.5 shrink-0 text-gold-400"
                />
                <a
                  href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
                  className="transition-colors hover:text-gold-400"
                >
                  {contactInfo.phone}
                </a>
              </li>
              <li className="flex items-start gap-2 text-sm text-charcoal-300">
                <Mail
                  size={16}
                  className="mt-0.5 shrink-0 text-gold-400"
                />
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="transition-colors hover:text-gold-400"
                >
                  {contactInfo.email}
                </a>
              </li>
              <li className="flex items-start gap-2 text-sm text-charcoal-300">
                <MapPin
                  size={16}
                  className="mt-0.5 shrink-0 text-gold-400"
                />
                <span>
                  {contactInfo.address}, {contactInfo.city}
                </span>
              </li>
              <li className="flex items-start gap-2 text-sm text-charcoal-300">
                <Clock
                  size={16}
                  className="mt-0.5 shrink-0 text-gold-400"
                />
                <div>
                  {contactInfo.hours.map((h) => (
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
        <div className="mt-12 flex flex-col items-center gap-6 border-t border-charcoal-700 pt-8 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-4">
            {contactInfo.socials.map((social) => {
              const Icon = getSocialIcon(social.platform);
              return (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg p-2 text-charcoal-400 transition-colors hover:bg-white/5 hover:text-gold-400"
                  aria-label={social.platform}
                >
                  <Icon size={20} />
                </a>
              );
            })}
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
