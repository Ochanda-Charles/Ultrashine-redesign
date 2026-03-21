import { OrganizationJsonLd, LocalBusinessJsonLd } from "@/components/seo/JsonLd";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { BrandTickerSection } from "@/components/sections/home/BrandTickerSection";
import { WhyChooseSection } from "@/components/sections/home/WhyChooseSection";
import { FeaturedBuildSection } from "@/components/sections/home/FeaturedBuildSection";
import { ServicesPreviewSection } from "@/components/sections/home/ServicesPreviewSection";
import { VehiclePreviewSection } from "@/components/sections/home/VehiclePreviewSection";
import { AwardsSection } from "@/components/sections/home/AwardsSection";
import { TestimonialsSection } from "@/components/sections/home/TestimonialsSection";
import { CTABannerSection } from "@/components/sections/home/CTABannerSection";
import { sanityFetch } from "@/sanity/lib/fetch";
import {
  FEATURED_SERVICES_QUERY,
  ALL_AWARDS_QUERY,
  FEATURED_TESTIMONIALS_QUERY,
  ALL_BUILDS_QUERY,
  ALL_BRAND_LOGOS_QUERY,
  SITE_SETTINGS_QUERY,
} from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type {
  SanityService,
  SanityAward,
  SanityTestimonial,
  SanityBuild,
  SanityBrandLogo,
  SanitySiteSettings,
} from "@/sanity/lib/types";

export default async function Home() {
  const [services, awards, testimonials, builds, brandLogos, siteSettings] = await Promise.all([
    sanityFetch<SanityService[]>({ query: FEATURED_SERVICES_QUERY, tags: ["service"] }),
    sanityFetch<SanityAward[]>({ query: ALL_AWARDS_QUERY, tags: ["award"] }),
    sanityFetch<SanityTestimonial[]>({ query: FEATURED_TESTIMONIALS_QUERY, tags: ["testimonial"] }),
    sanityFetch<SanityBuild[]>({ query: ALL_BUILDS_QUERY, tags: ["build"] }),
    sanityFetch<SanityBrandLogo[]>({ query: ALL_BRAND_LOGOS_QUERY, tags: ["brandLogo"] }),
    sanityFetch<SanitySiteSettings>({ query: SITE_SETTINGS_QUERY, tags: ["siteSettings"] }),
  ]);

  const featuredBuild = builds?.[0] ?? null;

  // Resolve brand logos: use CMS images if available, fall back to names-only
  const brandItems = (brandLogos ?? []).map((b) => ({
    name: b.name,
    logoUrl: b.logo ? urlFor(b.logo).height(40).url() : undefined,
  }));

  // Resolve hero fields from CMS
  const heroProps = siteSettings
    ? {
        heading: siteSettings.heroHeading,
        subheading: siteSettings.heroSubheading,
        description: siteSettings.heroDescription,
        ctaText: siteSettings.heroCtaText,
        imageUrl: siteSettings.heroImage
          ? urlFor(siteSettings.heroImage).width(1920).height(1080).url()
          : undefined,
      }
    : {};

  return (
    <main>
      <OrganizationJsonLd />
      <LocalBusinessJsonLd />
      <HeroSection {...heroProps} />
      <BrandTickerSection brands={brandItems} />
      <WhyChooseSection
        features={siteSettings?.whyChooseFeatures}
        sectionLabel={siteSettings?.whyChooseLabel}
        sectionTitle={siteSettings?.whyChooseTitle}
        sectionSubtitle={siteSettings?.whyChooseSubtitle}
      />
      <FeaturedBuildSection build={featuredBuild} />
      <VehiclePreviewSection />
      <ServicesPreviewSection
        services={services ?? []}
        sectionLabel={siteSettings?.servicesPreviewLabel}
        sectionTitle={siteSettings?.servicesPreviewTitle}
        sectionSubtitle={siteSettings?.servicesPreviewSubtitle}
      />
      <AwardsSection
        awards={awards ?? []}
        sectionLabel={siteSettings?.awardsLabel}
        sectionTitle={siteSettings?.awardsTitle}
        sectionSubtitle={siteSettings?.awardsSubtitle}
      />
      <TestimonialsSection
        testimonials={testimonials ?? []}
        sectionLabel={siteSettings?.testimonialsLabel}
        sectionTitle={siteSettings?.testimonialsTitle}
      />
      <CTABannerSection
        heading={siteSettings?.ctaHeading}
        description={siteSettings?.ctaDescription}
        whatsappNumber={siteSettings?.whatsappNumber}
        phone={siteSettings?.phone}
      />
    </main>
  );
}
