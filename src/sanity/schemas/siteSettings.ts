import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fieldsets: [
    { name: 'general', title: 'General / Branding', options: { collapsible: true } },
    { name: 'contact', title: 'Contact Details', options: { collapsible: true } },
    { name: 'social', title: 'Social Media', options: { collapsible: true } },
    { name: 'homeHero', title: 'Home — Hero Section', options: { collapsible: true, collapsed: true } },
    { name: 'homeSections', title: 'Home — Section Content', options: { collapsible: true, collapsed: true } },
    { name: 'aboutPage', title: 'About Page', options: { collapsible: true, collapsed: true } },
    { name: 'servicesPage', title: 'Services Page', options: { collapsible: true, collapsed: true } },
    { name: 'contactPage', title: 'Contact Page', options: { collapsible: true, collapsed: true } },
    { name: 'ctaBanner', title: 'CTA Banner', options: { collapsible: true, collapsed: true } },
    { name: 'whyChoose', title: 'Why Choose Us Section', options: { collapsible: true, collapsed: true } },
    { name: 'values', title: 'Company Values Section', options: { collapsible: true, collapsed: true } },
    { name: 'process', title: 'Our Process Section', options: { collapsible: true, collapsed: true } },
    { name: 'products', title: 'Products We Use Section', options: { collapsible: true, collapsed: true } },
    { name: 'awards', title: 'Awards Section', options: { collapsible: true, collapsed: true } },
    { name: 'testimonials', title: 'Testimonials Section', options: { collapsible: true, collapsed: true } },
    { name: 'servicesPreview', title: 'Services Preview Section (Home)', options: { collapsible: true, collapsed: true } },
    { name: 'statsSection', title: 'Company Stats', options: { collapsible: true, collapsed: true } },
    { name: 'velocityForged', title: 'Velocity Forged Page', options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    // ── General / Branding ──
    defineField({ name: 'companyName', title: 'Company Name', type: 'string', initialValue: 'Ultra Shine Auto', fieldset: 'general', validation: (r) => r.required().max(100) }),
    defineField({ name: 'tagline', title: 'Tagline', type: 'string', fieldset: 'general', validation: (r) => r.max(160) }),
    defineField({ name: 'siteDescription', title: 'Site Description (used in footer)', type: 'text', rows: 3, fieldset: 'general', validation: (r) => r.max(500) }),
    defineField({ name: 'logo', title: 'Logo', type: 'image', fieldset: 'general' }),

    // ── Contact Details ──
    defineField({ name: 'phone', title: 'Phone Number', type: 'string', fieldset: 'contact', validation: (r) => r.max(30) }),
    defineField({ name: 'email', title: 'Email', type: 'string', fieldset: 'contact', validation: (r) => r.email() }),
    defineField({ name: 'address', title: 'Address', type: 'text', rows: 2, fieldset: 'contact', validation: (r) => r.max(300) }),
    defineField({
      name: 'whatsappNumber',
      title: 'WhatsApp Number (digits only, with country code)',
      type: 'string',
      initialValue: '254748706420',
      fieldset: 'contact',
      validation: (r) => r.regex(/^\d{10,15}$/, { name: 'phone', invert: false }),
    }),
    defineField({
      name: 'whatsappMessage',
      title: 'Default WhatsApp Message',
      type: 'string',
      initialValue: "Hi Ultrashine Auto! I'd like to book a service.",
      fieldset: 'contact',
    }),
    defineField({
      name: 'businessHours',
      title: 'Business Hours',
      type: 'array',
      fieldset: 'contact',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'day', title: 'Day(s)', type: 'string' }),
          defineField({ name: 'time', title: 'Time', type: 'string' }),
        ],
        preview: { select: { title: 'day', subtitle: 'time' } },
      }],
    }),
    defineField({ name: 'googleMapsUrl', title: 'Google Maps Embed URL', type: 'url', fieldset: 'contact' }),
    defineField({ name: 'hours', title: 'Business Hours (legacy text — use structured Business Hours above)', type: 'text', rows: 2, hidden: true }),

    // ── Social Media ──
    defineField({
      name: 'socialLinks',
      title: 'Social Media Links',
      type: 'object',
      fieldset: 'social',
      fields: [
        defineField({ name: 'instagram', title: 'Instagram URL', type: 'url' }),
        defineField({ name: 'tiktok', title: 'TikTok URL', type: 'url' }),
        defineField({ name: 'facebook', title: 'Facebook URL', type: 'url' }),
        defineField({ name: 'youtube', title: 'YouTube URL', type: 'url' }),
      ],
    }),

    // ── Home — Hero Section ──
    defineField({ name: 'heroHeading', title: 'Hero Heading', type: 'string', fieldset: 'homeHero' }),
    defineField({ name: 'heroSubheading', title: 'Hero Subheading', type: 'string', fieldset: 'homeHero' }),
    defineField({ name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3, fieldset: 'homeHero' }),
    defineField({ name: 'heroImage', title: 'Hero Background Image', type: 'image', options: { hotspot: true }, fieldset: 'homeHero' }),
    defineField({ name: 'heroCtaText', title: 'Hero CTA Button Text', type: 'string', initialValue: 'Book Your Service', fieldset: 'homeHero' }),

    // ── Home — Section Content ──
    defineField({ name: 'featuredBuildLabel', title: 'Featured Build Section Label', type: 'string', initialValue: 'Featured Build', fieldset: 'homeSections' }),

    // ── About Page ──
    defineField({ name: 'aboutHeroLabel', title: 'Hero Label', type: 'string', initialValue: 'Our Story', fieldset: 'aboutPage' }),
    defineField({ name: 'aboutHeroTitle', title: 'Hero Title', type: 'string', initialValue: 'About Ultra Shine Auto', fieldset: 'aboutPage' }),
    defineField({ name: 'aboutHeroDescription', title: 'Hero Description', type: 'text', rows: 2, fieldset: 'aboutPage' }),
    defineField({ name: 'aboutHeroImage', title: 'Hero Background Image', type: 'image', options: { hotspot: true }, fieldset: 'aboutPage' }),
    defineField({ name: 'aboutStoryLabel', title: 'Our Story Section Label', type: 'string', initialValue: 'Our Story', fieldset: 'aboutPage' }),
    defineField({ name: 'aboutStoryTitle', title: 'Our Story Section Title', type: 'string', initialValue: 'Built on Passion, Driven by Excellence', fieldset: 'aboutPage' }),
    defineField({
      name: 'aboutStoryParagraphs',
      title: 'Our Story Paragraphs',
      description: 'Multiple paragraphs for the Our Story section',
      type: 'array',
      of: [{ type: 'text' }],
      fieldset: 'aboutPage',
    }),
    defineField({ name: 'aboutStoryImage', title: 'Our Story Image', type: 'image', options: { hotspot: true }, fieldset: 'aboutPage' }),
    defineField({ name: 'aboutStory', title: 'About — Our Story (legacy single text)', type: 'text', rows: 6, hidden: true }),

    // ── Services Page ──
    defineField({ name: 'servicesHeroLabel', title: 'Hero Label', type: 'string', initialValue: 'What We Offer', fieldset: 'servicesPage' }),
    defineField({ name: 'servicesHeroTitle', title: 'Hero Title', type: 'string', initialValue: 'Our Services', fieldset: 'servicesPage' }),
    defineField({ name: 'servicesHeroDescription', title: 'Hero Description', type: 'text', rows: 2, fieldset: 'servicesPage' }),
    defineField({ name: 'servicesHeroImage', title: 'Hero Background Image', type: 'image', options: { hotspot: true }, fieldset: 'servicesPage' }),

    // ── Contact Page ──
    defineField({ name: 'contactHeroLabel', title: 'Hero Label', type: 'string', initialValue: 'Get In Touch', fieldset: 'contactPage' }),
    defineField({ name: 'contactHeroTitle', title: 'Hero Title', type: 'string', initialValue: 'Contact Us', fieldset: 'contactPage' }),
    defineField({ name: 'contactHeroDescription', title: 'Hero Description', type: 'text', rows: 2, fieldset: 'contactPage' }),
    defineField({ name: 'contactHeroImage', title: 'Hero Background Image', type: 'image', options: { hotspot: true }, fieldset: 'contactPage' }),

    // ── CTA Banner ──
    defineField({ name: 'ctaHeading', title: 'CTA Heading', type: 'string', initialValue: 'Ready to Transform Your Vehicle?', fieldset: 'ctaBanner' }),
    defineField({ name: 'ctaDescription', title: 'CTA Description', type: 'text', rows: 2, fieldset: 'ctaBanner' }),

    // ── Why Choose Us Section ──
    defineField({ name: 'whyChooseLabel', title: 'Section Label', type: 'string', initialValue: 'Why Ultrashine', fieldset: 'whyChoose' }),
    defineField({ name: 'whyChooseTitle', title: 'Section Title', type: 'string', initialValue: 'Detailing, Elevated', fieldset: 'whyChoose' }),
    defineField({ name: 'whyChooseSubtitle', title: 'Section Subtitle', type: 'text', rows: 2, fieldset: 'whyChoose' }),
    defineField({
      name: 'whyChooseFeatures',
      title: 'Features',
      type: 'array',
      fieldset: 'whyChoose',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'title', title: 'Feature Title', type: 'string' }),
          defineField({ name: 'description', title: 'Description', type: 'text', rows: 2 }),
          defineField({ name: 'icon', title: 'Icon Name (lucide)', type: 'string', description: 'e.g. Award, Shield, Sparkles, Star' }),
        ],
        preview: { select: { title: 'title' } },
      }],
    }),

    // ── Company Values Section ──
    defineField({ name: 'valuesLabel', title: 'Section Label', type: 'string', initialValue: 'Our Values', fieldset: 'values' }),
    defineField({ name: 'valuesTitle', title: 'Section Title', type: 'string', initialValue: 'What Drives Us', fieldset: 'values' }),
    defineField({ name: 'valuesSubtitle', title: 'Section Subtitle', type: 'text', rows: 2, fieldset: 'values' }),
    defineField({
      name: 'companyValues',
      title: 'Values',
      type: 'array',
      fieldset: 'values',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'title', title: 'Value Title', type: 'string' }),
          defineField({ name: 'description', title: 'Description', type: 'text', rows: 2 }),
          defineField({ name: 'icon', title: 'Icon Name (lucide)', type: 'string' }),
        ],
        preview: { select: { title: 'title' } },
      }],
    }),

    // ── Our Process Section ──
    defineField({ name: 'processLabel', title: 'Section Label', type: 'string', initialValue: 'How It Works', fieldset: 'process' }),
    defineField({ name: 'processTitle', title: 'Section Title', type: 'string', initialValue: 'Our Process', fieldset: 'process' }),
    defineField({ name: 'processSubtitle', title: 'Section Subtitle', type: 'text', rows: 2, fieldset: 'process' }),
    defineField({
      name: 'processSteps',
      title: 'Steps',
      type: 'array',
      fieldset: 'process',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'title', title: 'Step Title', type: 'string' }),
          defineField({ name: 'description', title: 'Description', type: 'text', rows: 2 }),
          defineField({ name: 'icon', title: 'Icon Name (lucide)', type: 'string' }),
        ],
        preview: { select: { title: 'title' } },
      }],
    }),

    // ── Products We Use Section ──
    defineField({ name: 'productsLabel', title: 'Section Label', type: 'string', initialValue: 'What We Use', fieldset: 'products' }),
    defineField({ name: 'productsTitle', title: 'Section Title', type: 'string', initialValue: 'Premium Products & Brands', fieldset: 'products' }),
    defineField({ name: 'productsSubtitle', title: 'Section Subtitle', type: 'text', rows: 2, fieldset: 'products' }),
    defineField({
      name: 'productsUsed',
      title: 'Products',
      type: 'array',
      fieldset: 'products',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'category', title: 'Category (e.g. Paints)', type: 'string' }),
          defineField({ name: 'products', title: 'Product Names', type: 'array', of: [{ type: 'string' }] }),
        ],
        preview: { select: { title: 'category' } },
      }],
    }),

    // ── Awards Section ──
    defineField({ name: 'awardsLabel', title: 'Section Label', type: 'string', initialValue: 'Recognition', fieldset: 'awards' }),
    defineField({ name: 'awardsTitle', title: 'Section Title', type: 'string', initialValue: 'Awards & Certifications', fieldset: 'awards' }),
    defineField({ name: 'awardsSubtitle', title: 'Section Subtitle', type: 'text', rows: 2, fieldset: 'awards' }),

    // ── Testimonials Section ──
    defineField({ name: 'testimonialsLabel', title: 'Section Label', type: 'string', initialValue: 'Testimonials', fieldset: 'testimonials' }),
    defineField({ name: 'testimonialsTitle', title: 'Section Title', type: 'string', initialValue: 'What Our Clients Say', fieldset: 'testimonials' }),

    // ── Services Preview Section (Home) ──
    defineField({ name: 'servicesPreviewLabel', title: 'Section Label', type: 'string', initialValue: 'Our Services', fieldset: 'servicesPreview' }),
    defineField({ name: 'servicesPreviewTitle', title: 'Section Title', type: 'string', initialValue: 'What We Do Best', fieldset: 'servicesPreview' }),
    defineField({ name: 'servicesPreviewSubtitle', title: 'Section Subtitle', type: 'text', rows: 2, fieldset: 'servicesPreview' }),

    // ── Velocity Forged Page ──
    defineField({ name: 'velocityForgedHeroImage', title: 'Hero Background Image', type: 'image', options: { hotspot: true }, fieldset: 'velocityForged' }),
    defineField({
      name: 'velocityGallery',
      title: 'In The Wild — Gallery Images',
      description: 'Photos of Velocity Forged wheels on real cars',
      type: 'array',
      fieldset: 'velocityForged',
      of: [{ type: 'image', options: { hotspot: true } }],
    }),

    // ── Company Stats ──
    defineField({
      name: 'stats',
      title: 'Company Stats',
      type: 'object',
      fieldset: 'statsSection',
      fields: [
        defineField({ name: 'vehiclesTransformed', title: 'Vehicles Transformed', type: 'string', initialValue: '1000+' }),
        defineField({ name: 'yearsExperience', title: 'Years Experience', type: 'string', initialValue: '5+' }),
        defineField({ name: 'customerSatisfaction', title: 'Customer Satisfaction %', type: 'string', initialValue: '95%' }),
        defineField({ name: 'support', title: 'Support Availability', type: 'string', initialValue: '24/7' }),
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Site Settings' }
    },
  },
})
