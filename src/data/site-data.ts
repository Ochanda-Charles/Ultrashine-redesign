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
  whatsappMessage: string;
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
  ogImage: "/ultrashine_auto_logo.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
    specialties: ["Paint Correction", "Ceramic Coating", "PPF Installation"],
  },
  {
    name: "Melvin",
    role: "Senior Detailer",
    bio: "Melvin brings precision and artistry to every vehicle he touches. Specializing in multi-stage paint correction and ceramic coatings with 5 years of experience.",
    image: "/ultrashine_transparent.png",
    specialties: ["Paint Correction", "Interior Detailing", "Window Tinting"],
  },
  {
    name: "Esther",
    role: "Operations Manager",
    bio: "Esther ensures every client receives a premium experience from booking to delivery. She manages scheduling, quality control, and client relationships with meticulous care.",
    image: "/ultrashine_transparent.png",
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
    beforeImage: "/ultrashine_transparent2.png",
    afterImage: "/ultrashine_transparent.png",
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
    beforeImage: "/ultrashine_transparent2.png",
    afterImage: "/ultrashine_transparent.png",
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
    beforeImage: "/ultrashine_transparent2.png",
    afterImage: "/ultrashine_transparent.png",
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
    beforeImage: "/ultrashine_transparent2.png",
    afterImage: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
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
    image: "/ultrashine_transparent.png",
  },
];

// ─── Contact Information ────────────────────────────────────────────────────

export const contactInfo: ContactInfo = {
  phone: "+254 748 706 420",
  email: "info@ultrashineauto.co.ke",
  address: "Rangwe Rd, Industrial Area",
  city: "Nairobi",
  country: "Kenya",
  googleMapsUrl: "https://maps.google.com/?q=Rangwe+Rd+Nairobi+Kenya",
  whatsappMessage: "Hi Ultrashine Auto! I'd like to book a service.",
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
      url: "https://wa.me/254748706420",
      label: "+254 748 706 420",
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

// ─── Gallery ───────────────────────────────────────────────────────────────

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  category: string;
  vehicle: string;
  description: string;
  span?: string;
}

export const galleryCategories = [
  "All",
  "Custom Paint",
  "Leather",
  "PPF",
  "Ceramic",
  "Wraps",
  "Tint",
  "Detailing",
  "Interior",
] as const;

export const galleryItems: GalleryItem[] = [
  {
    id: "g1",
    src: "/ultrashine_transparent.png",
    alt: "Mercedes G63 ceramic coating",
    category: "Ceramic",
    vehicle: "Mercedes-AMG G63",
    description:
      "Full exterior Ceramic Pro 9H coating delivering mirror-like depth on this G-Wagon.",
    span: "sm:col-span-2 sm:row-span-2",
  },
  {
    id: "g2",
    src: "/ultrashine_transparent.png",
    alt: "BMW M4 paint correction",
    category: "Custom Paint",
    vehicle: "BMW M4 Competition",
    description:
      "Multi-stage paint correction removing years of swirl marks and restoring factory brilliance.",
  },
  {
    id: "g3",
    src: "/ultrashine_transparent.png",
    alt: "Range Rover PPF installation",
    category: "PPF",
    vehicle: "Range Rover Sport",
    description:
      "XPEL Ultimate Plus full-body PPF wrap for invisible protection against road debris.",
  },
  {
    id: "g4",
    src: "/ultrashine_transparent.png",
    alt: "Audi A5 vinyl wrap",
    category: "Wraps",
    vehicle: "Audi A5 B8.5",
    description:
      "Satin black vinyl wrap with gloss carbon accents — a complete color transformation.",
    span: "sm:col-span-2",
  },
  {
    id: "g5",
    src: "/ultrashine_transparent.png",
    alt: "Land Cruiser window tint",
    category: "Tint",
    vehicle: "Toyota Land Cruiser 300",
    description:
      "Ceramic window film at 15% all around for heat rejection, UV protection, and privacy.",
  },
  {
    id: "g6",
    src: "/ultrashine_transparent.png",
    alt: "Mercedes interior detailing",
    category: "Interior",
    vehicle: "Mercedes S-Class",
    description:
      "Deep interior restoration including leather treatment, dashboard UV protection, and ceramic coating.",
  },
  {
    id: "g7",
    src: "/ultrashine_transparent.png",
    alt: "Porsche 911 ceramic coating",
    category: "Ceramic",
    vehicle: "Porsche 911 Turbo S",
    description:
      "4-layer Ceramic Pro 9H coating on Guards Red — depth and gloss that stops people in their tracks.",
  },
  {
    id: "g8",
    src: "/ultrashine_transparent.png",
    alt: "BMW X5 leather restoration",
    category: "Leather",
    vehicle: "BMW X5 M50i",
    description:
      "Complete leather cleaning, conditioning, and ceramic protection for the full Merino interior.",
    span: "sm:col-span-2",
  },
  {
    id: "g9",
    src: "/ultrashine_transparent.png",
    alt: "Lexus LX exterior detailing",
    category: "Detailing",
    vehicle: "Lexus LX 600",
    description:
      "Full exterior detail with clay bar decontamination, machine polish, and paint sealant.",
  },
  {
    id: "g10",
    src: "/ultrashine_transparent.png",
    alt: "VW Golf R vinyl wrap",
    category: "Wraps",
    vehicle: "VW Golf R",
    description:
      "Nardo Grey full wrap with chrome delete — subtle aggression for the hot hatch.",
  },
  {
    id: "g11",
    src: "/ultrashine_transparent.png",
    alt: "Audi Q8 PPF",
    category: "PPF",
    vehicle: "Audi Q8 S-Line",
    description:
      "Full front-end PPF with self-healing technology — rock chips and road rash, solved.",
  },
  {
    id: "g12",
    src: "/ultrashine_transparent.png",
    alt: "Toyota Prado paint correction",
    category: "Custom Paint",
    vehicle: "Toyota Prado VX",
    description:
      "Two-stage paint correction followed by graphene ceramic coating for long-lasting protection.",
    span: "sm:col-span-2 sm:row-span-2",
  },
];

// ─── Velocity Forged Wheels ────────────────────────────────────────────────

export interface VelocityWheel {
  id: string;
  name: string;
  tagline: string;
  specs: { label: string; value: string }[];
  image: string;
}

export const velocityWheels: VelocityWheel[] = [
  {
    id: "vf-001",
    name: "VF-R1 Monoblock",
    tagline: "Lightweight track performance",
    specs: [
      { label: "Size", value: '18"–22"' },
      { label: "Weight", value: "From 8.2 kg" },
      { label: "Construction", value: "Monoblock Forged" },
      { label: "Finish", value: "Brushed Titanium" },
    ],
    image: "/ultrashine_transparent2.png",
  },
  {
    id: "vf-002",
    name: "VF-GT5 Split",
    tagline: "Aggressive concave profile",
    specs: [
      { label: "Size", value: '19"–23"' },
      { label: "Weight", value: "From 9.0 kg" },
      { label: "Construction", value: "2-Piece Forged" },
      { label: "Finish", value: "Gloss Black / Machined" },
    ],
    image: "/ultrashine_transparent2.png",
  },
  {
    id: "vf-003",
    name: "VF-S7 Mesh",
    tagline: "Classic motorsport heritage",
    specs: [
      { label: "Size", value: '18"–21"' },
      { label: "Weight", value: "From 7.8 kg" },
      { label: "Construction", value: "Monoblock Forged" },
      { label: "Finish", value: "Satin Bronze" },
    ],
    image: "/ultrashine_transparent2.png",
  },
  {
    id: "vf-004",
    name: "VF-10 Directional",
    tagline: "Aerodynamic flow design",
    specs: [
      { label: "Size", value: '20"–24"' },
      { label: "Weight", value: "From 9.5 kg" },
      { label: "Construction", value: "3-Piece Forged" },
      { label: "Finish", value: "Polished Aluminum" },
    ],
    image: "/ultrashine_transparent2.png",
  },
  {
    id: "vf-005",
    name: "VF-RS3 Concave",
    tagline: "Deep dish luxury",
    specs: [
      { label: "Size", value: '19"–22"' },
      { label: "Weight", value: "From 8.8 kg" },
      { label: "Construction", value: "2-Piece Forged" },
      { label: "Finish", value: "Matte Gunmetal" },
    ],
    image: "/ultrashine_transparent2.png",
  },
  {
    id: "vf-006",
    name: "VF-X1 Off-Road",
    tagline: "Rugged forged strength",
    specs: [
      { label: "Size", value: '17"–22"' },
      { label: "Weight", value: "From 10.2 kg" },
      { label: "Construction", value: "Monoblock Forged" },
      { label: "Finish", value: "Satin Black" },
    ],
    image: "/ultrashine_transparent2.png",
  },
];
