/**
 * One-time migration script: seed Sanity with data from src/data/site-data.ts
 *
 * Usage:
 *   1. Copy .env.local.example to .env.local and fill in your values
 *   2. Run: pnpm tsx scripts/migrate-to-sanity.ts
 *
 * Requires: SANITY_API_WRITE_TOKEN in .env.local
 *
 * This script is idempotent — it uses createIfNotExists so re-running
 * won't create duplicates for documents with stable _id values.
 */

import "dotenv/config";
import { createClient } from "@sanity/client";

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2024-01-01",
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
});

// ─── Services ────────────────────────────────────────────────────────────────

const services = [
  {
    _id: "service-paint-correction",
    title: "Paint Correction",
    slug: { _type: "slug", current: "paint-correction" },
    description:
      "Multi-stage machine polishing to remove swirl marks, scratches, and oxidation — restoring your paint to factory-fresh or better.",
    features: [
      "Single / dual / triple stage correction",
      "Swirl mark & scratch removal",
      "Oxidation treatment",
      "Paint depth measurement before & after",
    ],
    whatsappMessage: "Hi! I'd like to enquire about Paint Correction.",
    order: 1,
  },
  {
    _id: "service-ceramic-coating",
    title: "Ceramic Coating",
    slug: { _type: "slug", current: "ceramic-coating" },
    description:
      "Professional-grade ceramic coating provides years of paint protection, hydrophobic properties, and an intense gloss finish.",
    features: [
      "Up to 9H hardness",
      "Hydrophobic self-cleaning effect",
      "UV & chemical resistance",
      "5-year warranty available",
    ],
    whatsappMessage: "Hi! I'd like to enquire about Ceramic Coating.",
    order: 2,
  },
  {
    _id: "service-ppf",
    title: "Paint Protection Film (PPF)",
    slug: { _type: "slug", current: "ppf" },
    description:
      "Virtually invisible urethane film shields your paint from rock chips, road debris, and minor abrasions with self-healing technology.",
    features: [
      "Self-healing film",
      "Partial or full-body coverage",
      "Matte & gloss finishes",
      "10-year manufacturer warranty",
    ],
    whatsappMessage: "Hi! I'd like to enquire about PPF installation.",
    order: 3,
  },
  {
    _id: "service-vinyl-wrap",
    title: "Vinyl Wrapping",
    slug: { _type: "slug", current: "vinyl-wrapping" },
    description:
      "Full or partial vehicle wraps in thousands of colours and finishes — transform your car's look without permanent paint changes.",
    features: [
      "1,000+ colours & finishes",
      "Full body or partial wraps",
      "Matte, satin, gloss, chrome",
      "Colour change & protection in one",
    ],
    whatsappMessage: "Hi! I'd like to enquire about Vinyl Wrapping.",
    order: 4,
  },
  {
    _id: "service-window-tinting",
    title: "Window Tinting",
    slug: { _type: "slug", current: "window-tinting" },
    description:
      "Professional-grade window film reduces heat, glare, and UV radiation while enhancing privacy and aesthetics.",
    features: [
      "Ceramic & carbon film options",
      "UV & heat rejection",
      "Privacy & security tints",
      "Lifetime warranty",
    ],
    whatsappMessage: "Hi! I'd like to enquire about Window Tinting.",
    order: 5,
  },
  {
    _id: "service-interior-detailing",
    title: "Interior Detailing",
    slug: { _type: "slug", current: "interior-detailing" },
    description:
      "Deep-clean and rejuvenate your interior — from leather conditioning and fabric protection to odour elimination.",
    features: [
      "Leather cleaning & conditioning",
      "Fabric deep-cleaning",
      "Odour elimination",
      "Dashboard & trim restoration",
    ],
    whatsappMessage: "Hi! I'd like to enquire about Interior Detailing.",
    order: 6,
  },
];

// ─── Testimonials ─────────────────────────────────────────────────────────────

const testimonials = [
  {
    _id: "testimonial-1",
    quote:
      "The ceramic coating on my Porsche is absolutely flawless. The team's attention to detail is unmatched in Nairobi. Worth every shilling.",
    clientName: "James M.",
    carModel: "Porsche Cayenne",
    featured: true,
  },
  {
    _id: "testimonial-2",
    quote:
      "Had my BMW wrapped in matte black and I couldn't be happier. The finish is perfect and the team was professional throughout.",
    clientName: "Sarah K.",
    carModel: "BMW 5 Series",
    featured: true,
  },
  {
    _id: "testimonial-3",
    quote:
      "Paint correction on my Mercedes brought back the showroom shine. Incredible results — highly recommend Ultrashine Auto.",
    clientName: "David O.",
    carModel: "Mercedes C-Class",
    featured: true,
  },
  {
    _id: "testimonial-4",
    quote:
      "The PPF installation was done perfectly. You can't even see it's there, but the protection is excellent. Great team!",
    clientName: "Lisa N.",
    carModel: "Range Rover Sport",
    featured: false,
  },
];

// ─── Awards ──────────────────────────────────────────────────────────────────

const awards = [
  {
    _id: "award-1",
    title: "Best Auto Detailer — East Africa",
    year: 2023,
    order: 1,
  },
  {
    _id: "award-2",
    title: "Top Rated Auto Shop — Nairobi",
    year: 2022,
    order: 2,
  },
  {
    _id: "award-3",
    title: "Velocity Forged Certified Partner",
    year: 2022,
    order: 3,
  },
  {
    _id: "award-4",
    title: "Customer Excellence Award",
    year: 2023,
    order: 4,
  },
];

// ─── Team ────────────────────────────────────────────────────────────────────

const team = [
  {
    _id: "team-1",
    name: "Alex Kimani",
    role: "Founder & Master Detailer",
    bio: "15 years of passion for perfection. Alex founded Ultrashine with a single mission: to bring world-class auto care to East Africa.",
    order: 1,
  },
  {
    _id: "team-2",
    name: "Grace Wanjiku",
    role: "Paint Correction Specialist",
    bio: "Trained in Germany and Japan, Grace has corrected over 500 vehicles and holds multiple international certifications in paint correction.",
    order: 2,
  },
  {
    _id: "team-3",
    name: "Brian Omondi",
    role: "PPF & Wrap Technician",
    bio: "Brian's precision with PPF and vinyl is legendary. He handles every wrap installation from luxury sedans to supercars.",
    order: 3,
  },
  {
    _id: "team-4",
    name: "Fatuma Hassan",
    role: "Client Relations Manager",
    bio: "Fatuma ensures every client receives a white-glove experience from first enquiry to vehicle collection.",
    order: 4,
  },
];

// ─── Site Settings ────────────────────────────────────────────────────────────

const siteSettings = {
  _id: "siteSettings",
  _type: "siteSettings",
  companyName: "Ultra Shine Auto",
  tagline: "East Africa's Premier Auto Detailing Studio",
  siteDescription:
    "East Africa's premier auto detailing studio. Professional car wrapping, PPF, ceramic coating, paint correction, and custom builds in Nairobi, Kenya.",
  phone: "+254 748 706 420",
  email: "info@ultrashineauto.co.ke",
  address: "Rangwe Rd, Industrial Area, Nairobi",
  whatsappNumber: "254748706420",
  whatsappMessage: "Hi Ultrashine Auto! I'd like to book a service.",
  businessHours: [
    { _type: "object", _key: "bh1", day: "Monday – Friday", time: "8:00 AM – 6:00 PM" },
    { _type: "object", _key: "bh2", day: "Saturday", time: "9:00 AM – 4:00 PM" },
    { _type: "object", _key: "bh3", day: "Sunday", time: "Closed" },
  ],
  googleMapsUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.8175!2d36.8219!3d-1.2921!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sRangwe+Rd%2C+Nairobi!5e0!3m2!1sen!2ske!4v1",
  socialLinks: {
    instagram: "https://instagram.com/ultrashineauto",
    facebook: "https://facebook.com/ultrashineauto",
  },
  stats: {
    vehiclesTransformed: "500+",
    yearsExperience: "15+",
    customerSatisfaction: "100%",
    support: "24/7",
  },

  // ── Home — Hero Section ──
  heroHeading: "Transform Your Ride",
  heroSubheading: "East Africa's Premier Auto Detailing Studio",
  heroDescription:
    "Premium auto detailing, paint protection, and custom builds — delivered with obsessive attention to detail.",
  heroCtaText: "Book Your Service",

  // ── Home — Section Content ──
  featuredBuildLabel: "Featured Build",

  // ── Why Choose Us ──
  whyChooseLabel: "Why Ultrashine",
  whyChooseTitle: "Detailing, Elevated",
  whyChooseSubtitle:
    "We combine cutting-edge technology with obsessive attention to detail to deliver results that exceed expectations.",
  whyChooseFeatures: [
    {
      _type: "object",
      _key: "feat1",
      title: "Certified Professionals",
      description:
        "IDA & XPEL certified technicians delivering world-class results on every vehicle.",
      icon: "Shield",
    },
    {
      _type: "object",
      _key: "feat2",
      title: "Award-Winning Quality",
      description:
        "Recognized as East Africa's best detailing studio with multiple industry awards.",
      icon: "Award",
    },
    {
      _type: "object",
      _key: "feat3",
      title: "Meticulous Process",
      description:
        "Every vehicle receives a thorough multi-step process — no shortcuts, no compromises.",
      icon: "Clock",
    },
    {
      _type: "object",
      _key: "feat4",
      title: "Premium Products",
      description:
        "We use only the finest ceramic coatings, PPF films, and detailing compounds available.",
      icon: "Gem",
    },
  ],

  // ── Company Values ──
  valuesLabel: "Our Values",
  valuesTitle: "What Drives Us",
  valuesSubtitle:
    "Four pillars that guide every decision, every detail, and every vehicle we transform.",
  companyValues: [
    {
      _type: "object",
      _key: "val1",
      title: "Quality",
      description:
        "We use only premium products and proven techniques. No shortcuts, no compromises — just flawless results on every vehicle.",
      icon: "Star",
    },
    {
      _type: "object",
      _key: "val2",
      title: "Satisfaction",
      description:
        "Your happiness drives everything we do. We go above and beyond to ensure every client leaves with a smile and a stunning vehicle.",
      icon: "Heart",
    },
    {
      _type: "object",
      _key: "val3",
      title: "Innovation",
      description:
        "We stay at the forefront of detailing technology, constantly adopting new products, techniques, and equipment to deliver the best.",
      icon: "Zap",
    },
    {
      _type: "object",
      _key: "val4",
      title: "Integrity",
      description:
        "Honest pricing, transparent communication, and genuine care for your vehicle. We treat every car as if it were our own.",
      icon: "Shield",
    },
  ],

  // ── Our Process ──
  processLabel: "How It Works",
  processTitle: "Our Process",
  processSubtitle:
    "A seamless four-step journey from consultation to a flawless finish.",
  processSteps: [
    {
      _type: "object",
      _key: "step1",
      title: "Consultation",
      description:
        "We assess your vehicle's condition and discuss your goals to recommend the best services.",
      icon: "MessageCircle",
    },
    {
      _type: "object",
      _key: "step2",
      title: "Quote",
      description:
        "You receive a transparent, detailed quote with no hidden fees — tailored to your vehicle.",
      icon: "FileText",
    },
    {
      _type: "object",
      _key: "step3",
      title: "Execution",
      description:
        "Our certified technicians get to work using premium products and proven techniques.",
      icon: "Wrench",
    },
    {
      _type: "object",
      _key: "step4",
      title: "Quality Check",
      description:
        "Every inch is inspected under studio lighting before your vehicle is returned to perfection.",
      icon: "CheckCircle",
    },
  ],

  // ── Products We Use ──
  productsLabel: "What We Use",
  productsTitle: "Premium Products & Brands",
  productsSubtitle:
    "We partner with the world's leading manufacturers to ensure every product we apply meets the highest standards.",
  productsUsed: [
    { _type: "object", _key: "prod1", category: "Ceramic Coatings", products: ["Ceramic Pro", "Gtechniq", "IGL Coatings", "Gyeon"] },
    { _type: "object", _key: "prod2", category: "Paint Protection Film", products: ["XPEL Ultimate Plus", "SunTek Ultra", "3M Scotchgard Pro"] },
    { _type: "object", _key: "prod3", category: "Vinyl Wraps", products: ["3M 2080", "Avery Dennison", "Inozetek", "Hexis"] },
    { _type: "object", _key: "prod4", category: "Detailing Products", products: ["Meguiar's Professional", "Koch Chemie", "Sonax", "AutoFinesse"] },
    { _type: "object", _key: "prod5", category: "Window Films", products: ["3M Ceramic IR", "XPEL Prime XR Plus", "SunTek CXP"] },
    { _type: "object", _key: "prod6", category: "Polishing Systems", products: ["Rupes BigFoot", "Flex PXE", "Lake Country Pads"] },
  ],

  // ── Awards Section ──
  awardsLabel: "Recognition",
  awardsTitle: "Awards & Certifications",
  awardsSubtitle:
    "Our commitment to excellence has been recognized by leading automotive and business organizations.",

  // ── Testimonials Section ──
  testimonialsLabel: "Testimonials",
  testimonialsTitle: "What Our Clients Say",

  // ── Services Preview (Home) ──
  servicesPreviewLabel: "Our Services",
  servicesPreviewTitle: "What We Do Best",
  servicesPreviewSubtitle:
    "From paint correction to full-body PPF wraps, we offer a complete suite of premium auto detailing services.",

  // ── CTA Banner ──
  ctaHeading: "Ready to Transform Your Vehicle?",
  ctaDescription:
    "Get in touch today for a free consultation. We'll create a custom detailing plan tailored to your vehicle's needs.",

  // ── About Page ──
  aboutHeroLabel: "Our Story",
  aboutHeroTitle: "About Ultra Shine Auto",
  aboutHeroDescription:
    "East Africa's premier auto detailing studio, transforming vehicles to showroom perfection since 2018.",
  aboutStoryLabel: "Our Story",
  aboutStoryTitle: "Built on Passion, Driven by Excellence",
  aboutStoryParagraphs: [
    "Ultrashine Auto was born from a simple belief: every vehicle deserves to look its absolute best. What started as a one-man mobile detailing operation in Nairobi has grown into East Africa's most trusted auto detailing studio.",
    "Our journey began in 2018 when our founder Jose, armed with a passion for perfection and professional-grade equipment, started transforming vehicles one at a time. Word spread quickly — the attention to detail, the use of premium products, and the stunning results spoke for themselves.",
    "Today, we operate a state-of-the-art facility equipped with the latest in detailing technology. From multi-stage paint correction to self-healing PPF and ceramic coatings, we offer the full spectrum of vehicle protection and enhancement services.",
    "What hasn't changed is our commitment to excellence. Every vehicle that enters our studio receives the same meticulous care and attention that built our reputation from day one.",
  ],

  // ── Services Page ──
  servicesHeroLabel: "What We Offer",
  servicesHeroTitle: "Our Services",
  servicesHeroDescription:
    "From paint correction to full-body wraps, we offer a complete suite of premium auto detailing and protection services — each delivered with meticulous care.",

  // ── Contact Page ──
  contactHeroLabel: "Get In Touch",
  contactHeroTitle: "Contact Us",
  contactHeroDescription:
    "Ready to transform your vehicle? Reach out to us via WhatsApp for the fastest response, or use any of the channels below.",
};

// ─── Migration runner ─────────────────────────────────────────────────────────

async function migrate() {
  console.log("🚀 Starting Sanity migration...\n");

  const tx = client.transaction();

  // Site settings (singleton) — createIfNotExists + patch to update existing
  tx.createIfNotExists(siteSettings);
  const { _id, _type, ...settingsFields } = siteSettings;
  tx.patch(_id, (p) => p.set(settingsFields));

  // Services
  for (const service of services) {
    tx.createIfNotExists({ _type: "service", ...service });
  }

  // Testimonials
  for (const testimonial of testimonials) {
    tx.createIfNotExists({ _type: "testimonial", ...testimonial });
  }

  // Awards
  for (const award of awards) {
    tx.createIfNotExists({ _type: "award", ...award });
  }

  // Team
  for (const member of team) {
    tx.createIfNotExists({ _type: "teamMember", ...member });
  }

  try {
    const result = await tx.commit({ visibility: "async" });
    console.log(`✅ Migration complete! ${result.results.length} documents processed.`);
    console.log("\n📝 Next steps:");
    console.log("  1. Open your Sanity Studio at /studio");
    console.log("  2. Review and add images to services, team members, and awards");
    console.log("  3. Add gallery items and builds via the Studio");
    console.log("  4. Add Velocity Forged wheel products via the Studio");
  } catch (err) {
    console.error("❌ Migration failed:", err);
    process.exit(1);
  }
}

migrate();
