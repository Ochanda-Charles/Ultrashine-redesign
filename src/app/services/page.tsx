import type { Metadata } from "next";
import { ServicesHero } from "@/components/sections/services/ServicesHero";
import { ServicesList } from "@/components/sections/services/ServicesList";
import { ProductsSection } from "@/components/sections/services/ProductsSection";
import { ProcessTimeline } from "@/components/sections/services/ProcessTimeline";
import { VehiclePreviewSection } from "@/components/sections/home/VehiclePreviewSection";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_SERVICES_QUERY, SITE_SETTINGS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanityService, SanitySiteSettings } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "Car Customization Services Nairobi | Wraps, PPF, Ceramic Coating",
  description:
    "Full range of premium auto detailing services in Nairobi — paint correction, ceramic coating, PPF, vinyl wrapping, window tinting, interior detailing, and more.",
};

export default async function ServicesPage() {
  const [services, siteSettings] = await Promise.all([
    sanityFetch<SanityService[]>({ query: ALL_SERVICES_QUERY, tags: ["service"] }),
    sanityFetch<SanitySiteSettings>({ query: SITE_SETTINGS_QUERY, tags: ["siteSettings"] }),
  ]);

  const servicesHeroImageUrl = siteSettings?.servicesHeroImage
    ? urlFor(siteSettings.servicesHeroImage).width(1920).height(1080).url()
    : undefined;

  return (
    <main>
      <ServicesHero
        label={siteSettings?.servicesHeroLabel}
        title={siteSettings?.servicesHeroTitle}
        description={siteSettings?.servicesHeroDescription}
        imageUrl={servicesHeroImageUrl}
      />
      <VehiclePreviewSection />
      <ServicesList services={services ?? []} />
      <ProductsSection
        products={siteSettings?.productsUsed}
        sectionLabel={siteSettings?.productsLabel}
        sectionTitle={siteSettings?.productsTitle}
        sectionSubtitle={siteSettings?.productsSubtitle}
      />
      <ProcessTimeline
        steps={siteSettings?.processSteps}
        sectionLabel={siteSettings?.processLabel}
        sectionTitle={siteSettings?.processTitle}
        sectionSubtitle={siteSettings?.processSubtitle}
      />
    </main>
  );
}
