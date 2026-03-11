// ─── Types ──────────────────────────────────────────────────────────────────

export interface Service {
  id: string;
  title: string;
  tagline: string;
  description: string;
  features: string[];
  priceRange: string;
  image: string;
  icon: string;
}

export interface Award {
  year: number;
  title: string;
  organization: string;
  description: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image: string;
  specialties: string[];
}

export interface Build {
  id: string;
  title: string;
  vehicle: string;
  description: string;
  services: string[];
  beforeImage: string;
  afterImage: string;
  testimonial?: {
    quote: string;
    author: string;
  };
}

export interface WheelService {
  id: string;
  title: string;
  description: string;
  features: string[];
  image: string;
}

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
  city: string;
  country: string;
  googleMapsUrl: string;
  hours: { day: string; time: string }[];
  socials: { platform: string; url: string; label: string }[];
}

// ─── Site Metadata ──────────────────────────────────────────────────────────

export const siteMetadata = {
  name: "Ultrashine Auto",
  tagline: "East Africa's Premier Auto Detailing Studio",
  description:
    "Professional auto detailing, paint protection, ceramic coating, and custom builds. Transforming vehicles to showroom perfection since 2018.",
  url: "https://ultrashineauto.co.ke",
  ogImage: "/images/og-image.jpg",
} as const;

// ─── Navigation ─────────────────────────────────────────────────────────────

export const navigation = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Builds", href: "/builds" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
  { label: "Velocity Forged", href: "/velocity-forged" },
] as const;

// ─── Services ───────────────────────────────────────────────────────────────

export const services: Service[] = [
  {
    id: "paint-correction",
    title: "Paint Correction",
    tagline: "Restore your vehicle's original brilliance",
    description:
      "Multi-stage paint correction to remove swirl marks, scratches, oxidation, and other imperfections. We bring your paint back to better-than-new condition using professional-grade compounds and polishes.",
    features: [
      "Single-stage correction",
      "Two-stage correction",
      "Multi-stage correction",
      "Scratch removal",
      "Swirl mark removal",
      "Oxidation treatment",
    ],
    priceRange: "KSh 15,000 – 60,000",
    image: "/images/services/paint-correction.jpg",
    icon: "Sparkles",
  },
  {
    id: "ceramic-coating",
    title: "Ceramic Coating",
    tagline: "Ultimate paint protection for years",
    description:
      "Professional-grade ceramic coatings that provide a permanent bond with your vehicle's paint, offering unmatched gloss, hydrophobic properties, and protection against UV rays, chemicals, and environmental contaminants.",
    features: [
      "9H hardness coating",
      "Hydrophobic protection",
      "UV ray protection",
      "Chemical resistance",
      "5-year warranty option",
      "Annual maintenance plans",
    ],
    priceRange: "KSh 40,000 – 150,000",
    image: "/images/services/ceramic-coating.jpg",
    icon: "Shield",
  },
  {
    id: "paint-protection-film",
    title: "Paint Protection Film (PPF)",
    tagline: "Invisible armor for your vehicle",
    description:
      "Self-healing paint protection film that shields your vehicle from rock chips, road debris, bug splatter, and minor abrasions. Virtually invisible and maintains your paint's original appearance.",
    features: [
      "Full front-end coverage",
      "Full body wrap",
      "Partial coverage options",
      "Self-healing technology",
      "10-year warranty",
      "Matte & gloss finishes",
    ],
    priceRange: "KSh 80,000 – 400,000",
    image: "/images/services/ppf.jpg",
    icon: "ShieldCheck",
  },
  {
    id: "interior-detailing",
    title: "Interior Detailing",
    tagline: "A pristine cabin experience",
    description:
      "Comprehensive interior cleaning and restoration including deep cleaning, leather conditioning, fabric protection, and odor elimination. Every surface meticulously cleaned and protected.",
    features: [
      "Deep vacuuming & extraction",
      "Leather cleaning & conditioning",
      "Fabric protection",
      "Dashboard & trim restoration",
      "Odor elimination",
      "Interior ceramic coating",
    ],
    priceRange: "KSh 8,000 – 35,000",
    image: "/images/services/interior-detailing.jpg",
    icon: "Armchair",
  },
  {
    id: "exterior-detailing",
    title: "Exterior Detailing",
    tagline: "Head-turning shine, every time",
    description:
      "Full exterior wash, clay bar treatment, polish, and sealant application. Our meticulous process ensures every inch of your vehicle's exterior gleams with a mirror-like finish.",
    features: [
      "Hand wash & dry",
      "Clay bar decontamination",
      "Machine polish",
      "Paint sealant",
      "Wheel & tire detailing",
      "Glass treatment",
    ],
    priceRange: "KSh 5,000 – 25,000",
    image: "/images/services/exterior-detailing.jpg",
    icon: "Car",
  },
  {
    id: "window-tinting",
    title: "Window Tinting",
    tagline: "Style, privacy, and protection",
    description:
      "Premium window tinting films that reduce heat, block UV rays, enhance privacy, and give your vehicle a sleek, sophisticated look. Professional installation with no bubbles or peeling.",
    features: [
      "Ceramic tint films",
      "Carbon tint films",
      "UV rejection up to 99%",
      "Heat reduction",
      "Custom shade options",
      "Lifetime warranty",
    ],
    priceRange: "KSh 12,000 – 45,000",
    image: "/images/services/window-tinting.jpg",
    icon: "Sun",
  },
  {
    id: "vinyl-wrapping",
    title: "Vinyl Wrapping",
    tagline: "Complete color change, limitless possibilities",
    description:
      "Transform your vehicle's appearance with premium vinyl wraps. Choose from hundreds of colors and finishes including matte, satin, gloss, and textured options — all fully reversible and paint-safe.",
    features: [
      "Full body color change",
      "Partial wraps & accents",
      "Matte, satin & gloss finishes",
      "Chrome delete",
      "Custom designs & graphics",
      "Paint-safe & reversible",
    ],
    priceRange: "KSh 60,000 – 350,000",
    image: "/images/services/vinyl-wrapping.jpg",
    icon: "Palette",
  },
  {
    id: "headlight-restoration",
    title: "Headlight Restoration",
    tagline: "Crystal-clear visibility restored",
    description:
      "Professional headlight restoration that removes yellowing, haze, and oxidation. Includes UV-resistant clear coat to keep your headlights crystal clear for years to come.",
    features: [
      "Oxidation removal",
      "UV clear coat protection",
      "Improved night visibility",
      "Fog light restoration",
      "Taillight restoration",
      "Lens polishing",
    ],
    priceRange: "KSh 3,000 – 12,000",
    image: "/images/services/headlight-restoration.jpg",
    icon: "Lightbulb",
  },
  {
    id: "engine-bay-detailing",
    title: "Engine Bay Detailing",
    tagline: "Under the hood perfection",
    description:
      "Thorough engine bay cleaning and dressing that removes grease, grime, and contaminants. Finished with protective dressings for a clean, showroom-quality engine compartment.",
    features: [
      "Degreasing & steam cleaning",
      "Plastic & rubber dressing",
      "Metal polishing",
      "Hose & wire protection",
      "Corrosion prevention",
      "Photo-ready finish",
    ],
    priceRange: "KSh 5,000 – 15,000",
    image: "/images/services/engine-bay.jpg",
    icon: "Wrench",
  },
];

// ─── Awards & Recognition ───────────────────────────────────────────────────

export const awards: Award[] = [
  {
    year: 2024,
    title: "Best Auto Detailing Studio",
    organization: "Kenya Automotive Awards",
    description: "Recognized as the leading detailing studio in East Africa.",
  },
  {
    year: 2023,
    title: "Excellence in Ceramic Coating",
    organization: "International Detailing Association",
    description:
      "Certified for outstanding ceramic coating application standards.",
  },
  {
    year: 2023,
    title: "Customer Choice Award",
    organization: "Nairobi Business Excellence",
    description: "Voted #1 by customers for exceptional service quality.",
  },
  {
    year: 2022,
    title: "Innovation in PPF Installation",
    organization: "XPEL Certified Installers",
    description:
      "Top-rated PPF installer in the East African region.",
  },
];

// ─── Team ───────────────────────────────────────────────────────────────────

export const team: TeamMember[] = [
  {
    name: "Jose",
    role: "Founder & Lead Detailer",
    bio: "With a relentless passion for perfection, Jose founded Ultrashine Auto to bring world-class detailing to East Africa. IDA and XPEL certified, he leads every major project with hands-on expertise.",
    image: "/images/team/jose.jpg",
    specialties: ["Paint Correction", "Ceramic Coating", "PPF Installation"],
  },
  {
    name: "Melvin",
    role: "Senior Detailer",
    bio: "Melvin brings precision and artistry to every vehicle he touches. Specializing in multi-stage paint correction and ceramic coatings with 5 years of experience.",
    image: "/images/team/melvin.jpg",
    specialties: ["Paint Correction", "Interior Detailing", "Window Tinting"],
  },
  {
    name: "Esther",
    role: "Operations Manager",
    bio: "Esther ensures every client receives a premium experience from booking to delivery. She manages scheduling, quality control, and client relationships with meticulous care.",
    image: "/images/team/esther.jpg",
    specialties: ["Client Relations", "Quality Assurance", "Scheduling"],
  },
];

// ─── Featured Builds ────────────────────────────────────────────────────────

export const builds: Build[] = [
  {
    id: "mercedes-g63-restoration",
    title: "The G63 Transformation",
    vehicle: "2023 Mercedes-AMG G63",
    description:
      "Complete paint correction, ceramic coating, PPF full body wrap, and interior restoration. This G63 went from daily-driven to showroom-ready in 5 days.",
    services: ["Paint Correction", "Ceramic Coating", "PPF", "Interior Detailing"],
    beforeImage: "/images/builds/g63-before.jpg",
    afterImage: "/images/builds/g63-after.jpg",
    testimonial: {
      quote:
        "I couldn't believe it was the same car. Ultrashine brought my G-Wagon back to life!",
      author: "James K.",
    },
  },
  {
    id: "range-rover-sport-detail",
    title: "The Range Rover Revival",
    vehicle: "2022 Range Rover Sport",
    description:
      "Extensive exterior detail with two-stage paint correction, graphene ceramic coating, and complete interior rejuvenation including leather treatment.",
    services: ["Paint Correction", "Ceramic Coating", "Interior Detailing"],
    beforeImage: "/images/builds/rr-sport-before.jpg",
    afterImage: "/images/builds/rr-sport-after.jpg",
    testimonial: {
      quote:
        "The attention to detail is unmatched. My Range Rover has never looked this good, not even when it was brand new.",
      author: "Amina R.",
    },
  },
  {
    id: "toyota-landcruiser-300",
    title: "The LC300 Shield",
    vehicle: "2024 Toyota Land Cruiser 300",
    description:
      "Full front PPF protection, ceramic coating on remaining panels, window tinting, and wheel ceramic coating for this brand-new LC300.",
    services: ["PPF", "Ceramic Coating", "Window Tinting"],
    beforeImage: "/images/builds/lc300-before.jpg",
    afterImage: "/images/builds/lc300-after.jpg",
  },
  {
    id: "bmw-m4-full-detail",
    title: "The M4 Masterpiece",
    vehicle: "2023 BMW M4 Competition",
    description:
      "Show-car level detail with multi-stage correction, XPEL Ultimate Plus PPF, and Ceramic Pro 9H coating. Finished with a custom wheel ceramic treatment.",
    services: [
      "Paint Correction",
      "PPF",
      "Ceramic Coating",
      "Wheel Coating",
    ],
    beforeImage: "/images/builds/m4-before.jpg",
    afterImage: "/images/builds/m4-after.jpg",
    testimonial: {
      quote:
        "Absolute perfection. The team at Ultrashine treated my M4 like it was their own.",
      author: "Peter M.",
    },
  },
];

// ─── Wheel Services ─────────────────────────────────────────────────────────

export const wheelServices: WheelService[] = [
  {
    id: "wheel-ceramic-coating",
    title: "Wheel Ceramic Coating",
    description:
      "Protect your wheels with a dedicated ceramic coating that repels brake dust, road grime, and makes cleaning effortless.",
    features: [
      "Brake dust protection",
      "Easy cleaning",
      "High-gloss finish",
      "Heat resistant up to 700°C",
    ],
    image: "/images/wheels/ceramic-coating.jpg",
  },
  {
    id: "wheel-restoration",
    title: "Wheel Restoration",
    description:
      "Complete wheel restoration including curb rash repair, refinishing, and color-matching to bring your wheels back to pristine condition.",
    features: [
      "Curb rash repair",
      "Color matching",
      "Custom finishes",
      "Diamond cut refurbishment",
    ],
    image: "/images/wheels/restoration.jpg",
  },
  {
    id: "caliper-painting",
    title: "Caliper Painting",
    description:
      "Custom caliper painting with high-temperature paint in any color. Add a pop of color behind your wheels for that performance look.",
    features: [
      "High-temp paint",
      "Custom colors",
      "Brand logo application",
      "Clear coat protection",
    ],
    image: "/images/wheels/caliper-painting.jpg",
  },
];

// ─── Contact Information ────────────────────────────────────────────────────

export const contactInfo: ContactInfo = {
  phone: "+254 700 000 000",
  email: "info@ultrashineauto.co.ke",
  address: "Industrial Area, Mombasa Road",
  city: "Nairobi",
  country: "Kenya",
  googleMapsUrl: "https://maps.google.com/?q=Ultrashine+Auto+Nairobi",
  hours: [
    { day: "Monday – Friday", time: "8:00 AM – 6:00 PM" },
    { day: "Saturday", time: "9:00 AM – 4:00 PM" },
    { day: "Sunday", time: "Closed" },
  ],
  socials: [
    {
      platform: "Instagram",
      url: "https://instagram.com/ultrashineauto",
      label: "@ultrashineauto",
    },
    {
      platform: "Facebook",
      url: "https://facebook.com/ultrashineauto",
      label: "Ultrashine Auto",
    },
    {
      platform: "TikTok",
      url: "https://tiktok.com/@ultrashineauto",
      label: "@ultrashineauto",
    },
    {
      platform: "WhatsApp",
      url: "https://wa.me/254700000000",
      label: "+254 700 000 000",
    },
  ],
};

// ─── Testimonials ───────────────────────────────────────────────────────────

export const testimonials = [
  {
    quote:
      "Ultrashine Auto transformed my car completely. The ceramic coating is absolutely stunning, and the paint correction removed years of neglect. Highly recommend!",
    author: "James K.",
    vehicle: "Mercedes-AMG G63",
    rating: 5,
  },
  {
    quote:
      "Best detailing studio in Nairobi, hands down. The team is professional, the results are flawless, and the facility is top-notch.",
    author: "Amina R.",
    vehicle: "Range Rover Sport",
    rating: 5,
  },
  {
    quote:
      "I've tried many detailers in the city but Ultrashine is on another level. The PPF installation was seamless — you can't even tell it's there.",
    author: "Peter M.",
    vehicle: "BMW M4 Competition",
    rating: 5,
  },
  {
    quote:
      "My Land Cruiser looks brand new after the full detail. The interior smells amazing and the paint is like a mirror. Will definitely be back.",
    author: "Grace W.",
    vehicle: "Toyota Land Cruiser 300",
    rating: 5,
  },
] as const;

// ─── Stats ──────────────────────────────────────────────────────────────────

export const stats = [
  { label: "Vehicles Detailed", value: "1,000+", numericValue: 1000 },
  { label: "Years Experience", value: "5+", numericValue: 5 },
  { label: "Customer Satisfaction", value: "95%", numericValue: 95 },
  { label: "Support Availability", value: "24/7", numericValue: 24 },
] as const;
