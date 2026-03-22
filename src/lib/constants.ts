// ─── Site-Wide Constants ─────────────────────────────────────────────────────
// Single source of truth for values used across metadata, JSON-LD, and pages.

export const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://ultrashineauto.co.ke";
export const DEFAULT_OG_IMAGE = "/images/og/og-image.jpg";

// Static constants for layout components that don't need CMS management

export const navigation = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Builds', href: '/builds' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
  { label: 'Velocity Forged', href: '/velocity-forged' },
] as const

// Hardcoded fallback contact details — update here if details change,
// OR update in Sanity siteSettings (used in page-level components)
export const WHATSAPP_NUMBER = '254748706420'
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`
export const WHATSAPP_MESSAGE = "Hi Ultrashine Auto! I'd like to book a service."
export const PHONE = '+254 748 706 420'
export const EMAIL = 'info@ultrashineauto.co.ke'
export const ADDRESS = 'Rangwe Rd, Industrial Area, Nairobi'
export const INSTAGRAM_URL = 'https://instagram.com/ultrashineauto'
export const FACEBOOK_URL = 'https://facebook.com/ultrashineauto'

export const BUSINESS_HOURS = [
  { day: 'Monday – Friday', time: '8:00 AM – 6:00 PM' },
  { day: 'Saturday', time: '9:00 AM – 4:00 PM' },
  { day: 'Sunday', time: 'Closed' },
] as const

export const SITE_DESCRIPTION =
  "East Africa's premier auto detailing studio. Professional car wrapping, PPF, ceramic coating, paint correction, and custom builds in Nairobi, Kenya."
