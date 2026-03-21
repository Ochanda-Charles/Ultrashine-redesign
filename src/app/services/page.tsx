import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd, ServicesJsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { ServicesHero } from "@/components/sections/services/ServicesHero";
import { ServicesList } from "@/components/sections/services/ServicesList";
import { ProductsSection } from "@/components/sections/services/ProductsSection";
import { ProcessTimeline } from "@/components/sections/services/ProcessTimeline";
import { VehiclePreviewSection } from "@/components/sections/home/VehiclePreviewSection";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_SERVICES_QUERY, SITE_SETTINGS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanityService, SanitySiteSettings } from "@/sanity/lib/types";
import { DEFAULT_OG_IMAGE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Ceramic Coating, PPF & Car Wrapping Nairobi | Services",
  description:
    "Premium auto detailing services in Nairobi — ceramic coating, PPF installation, vinyl wrapping, window tinting, paint correction & interior detailing. Get a free quote!",
  keywords: [
    "ceramic coating Nairobi",
    "paint protection film Nairobi",
    "car wrapping Nairobi",
    "vinyl wrap Kenya",
    "window tinting Nairobi",
    "paint correction Kenya",
    "interior detailing Nairobi",
    "car polishing Nairobi",
    "ppf installation Nairobi",
    "auto body protection Kenya",
  ],
  alternates: {
    canonical: "https://ultrashineauto.co.ke/services",
  },
  openGraph: {
    title: "Ceramic Coating, PPF & Car Wrapping Nairobi | Ultra Shine Auto",
    description:
      "Full range of premium auto detailing services in Nairobi — ceramic coating, PPF, vinyl wrapping, window tinting, paint correction & more.",
    url: "https://ultrashineauto.co.ke/services",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Auto detailing services at Ultra Shine Auto Nairobi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ceramic Coating, PPF & Car Wrapping Nairobi",
    description: "Premium auto detailing services in Nairobi — ceramic coating, PPF, vinyl wrapping, window tinting & more.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function ServicesPage() {
  const [services, siteSettings] = await Promise.all([
    sanityFetch<SanityService[]>({ query: ALL_SERVICES_QUERY, tags: ["service"] }),
    sanityFetch<SanitySiteSettings>({ query: SITE_SETTINGS_QUERY, tags: ["siteSettings"] }),
  ]);

  const servicesHeroImageUrl = siteSettings?.servicesHeroImage
    ? urlFor(siteSettings.servicesHeroImage).width(1920).height(1080).url()
    : undefined;

  // Build JSON-LD service items
  const serviceJsonLdItems = (services ?? []).map((s) => ({
    name: s.title,
    description: s.description,
    image: s.image ? urlFor(s.image).width(600).height(400).url() : undefined,
  }));

  return (
    <main>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Services", href: "/services" }]} />
      <ServicesJsonLd services={serviceJsonLdItems} />
      <Breadcrumbs items={[{ label: "Services", href: "/services" }]} />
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

      {/* Internal linking section */}
      <section className="border-t border-charcoal-700/50 py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">See Our Work in Action</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-charcoal-300 sm:text-base">
            Browse real results from our Nairobi workshop — ceramic coatings, PPF installs, full wraps, and signature performance builds.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4">
            <Link href="/gallery" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-charcoal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 hover:border-brand-500 sm:w-auto">
              View Detailing Gallery
            </Link>
            <Link href="/builds" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-charcoal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 hover:border-brand-500 sm:w-auto">
              Explore Signature Builds
            </Link>
            <Link href="/velocity-forged" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-charcoal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 hover:border-brand-500 sm:w-auto">
              Shop Forged Wheels
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
