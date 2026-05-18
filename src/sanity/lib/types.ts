// Shared Sanity image type
export interface SanityImage {
  _type: 'image'
  asset: { _ref: string; _type: 'reference' }
  hotspot?: { x: number; y: number }
  alt?: string
}

// Services
export interface SanityService {
  _id: string
  title: string
  slug: { current: string }
  description: string
  image?: SanityImage
  features: string[]
  whatsappMessage?: string
}

// Gallery
export interface SanityGalleryItem {
  _id: string
  title: string
  image: SanityImage
  category: string
  description?: string
  date?: string
}

// Build
export interface SanityBuild {
  _id: string
  title: string
  slug: { current: string }
  subtitle?: string
  tag?: string
  nickname?: string
  nicknameTranslation?: string
  heroImage?: SanityImage
  heroVideo?: { _type: string; asset: { _ref: string } }
  story?: string
  storyBlocks?: Array<{
    label: string
    paragraphs: string[]
    highlights: string[]
  }>
  stats?: {
    bhp?: number
    torque?: number
    zeroToHundred?: number
    hundredToTwoHundred?: number
  }
  dynoStats?: Array<{
    label: string
    value: number
    unit: string
    stockValue: number
  }>
  specTabs?: Array<{ tabName: string; specs: string[] }>
  gallery?: SanityImage[]
  angleShowcase?: Array<{ image: SanityImage; label: string }>
  featuredVideoUrl?: string
  buildDuration?: string
  buildHours?: string
  description?: string
}

// Team
export interface SanityTeamMember {
  _id: string
  name: string
  role: string
  photo?: SanityImage
  bio: string
}

// Award
export interface SanityAward {
  _id: string
  title: string
  year: number
  image?: SanityImage
}

// Testimonial
export interface SanityTestimonial {
  _id: string
  quote: string
  clientName: string
  carModel?: string
  rating?: number
}

// Wheel product
export interface SanityWheelProduct {
  _id: string
  model: string
  slug?: { current: string }
  description?: string
  image?: SanityImage
  specs: string[]
  availableSizes?: number[]
}

// Blog post
export interface SanityBlogPost {
  _id: string
  title: string
  slug: { current: string }
  coverImage?: SanityImage
  excerpt?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body?: any[]
  category?: string
  publishedAt?: string
}

// Brand logo
export interface SanityBrandLogo {
  _id: string
  name: string
  logo?: SanityImage
}

// Business hours entry
export interface SanityBusinessHour {
  day: string
  time: string
}

// Site settings
export interface SanitySiteSettings {
  companyName?: string
  tagline?: string
  siteDescription?: string
  heroHeading?: string
  heroSubheading?: string
  heroDescription?: string
  heroImage?: SanityImage
  heroCtaText?: string
  logo?: SanityImage
  phone?: string
  email?: string
  address?: string
  hours?: string
  whatsappNumber?: string
  whatsappMessage?: string
  businessHours?: SanityBusinessHour[]
  googleMapsUrl?: string
  socialLinks?: {
    instagram?: string
    tiktok?: string
    facebook?: string
    youtube?: string
  }
  // Home sections
  featuredBuildLabel?: string
  // About page
  aboutHeroLabel?: string
  aboutHeroTitle?: string
  aboutHeroDescription?: string
  aboutHeroImage?: SanityImage
  aboutStoryLabel?: string
  aboutStoryTitle?: string
  aboutStory?: string
  aboutStoryParagraphs?: string[]
  aboutStoryImage?: SanityImage
  // Services page
  servicesHeroLabel?: string
  servicesHeroTitle?: string
  servicesHeroDescription?: string
  servicesHeroImage?: SanityImage
  // Contact page
  contactHeroLabel?: string
  contactHeroTitle?: string
  contactHeroDescription?: string
  contactHeroImage?: SanityImage
  // Velocity Forged page
  velocityForgedHeroImage?: SanityImage
  velocityGallery?: SanityImage[]
  // CTA banner
  ctaHeading?: string
  ctaDescription?: string
  // Why Choose section
  whyChooseLabel?: string
  whyChooseTitle?: string
  whyChooseSubtitle?: string
  whyChooseFeatures?: Array<{ title: string; description: string; icon?: string }>
  // Values section
  valuesLabel?: string
  valuesTitle?: string
  valuesSubtitle?: string
  companyValues?: Array<{ title: string; description: string; icon?: string }>
  // Process section
  processLabel?: string
  processTitle?: string
  processSubtitle?: string
  processSteps?: Array<{ title: string; description: string; icon?: string }>
  // Products section
  productsLabel?: string
  productsTitle?: string
  productsSubtitle?: string
  productsUsed?: Array<{ category: string; products: string[] }>
  // Awards section
  awardsLabel?: string
  awardsTitle?: string
  awardsSubtitle?: string
  // Testimonials section
  testimonialsLabel?: string
  testimonialsTitle?: string
  // Services preview (home)
  servicesPreviewLabel?: string
  servicesPreviewTitle?: string
  servicesPreviewSubtitle?: string
  // Stats
  stats?: {
    vehiclesTransformed?: string
    yearsExperience?: string
    customerSatisfaction?: string
    support?: string
  }
}
