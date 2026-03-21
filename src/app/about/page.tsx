import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { DEFAULT_OG_IMAGE } from "@/lib/constants";
import { AboutHero } from "@/components/sections/about/AboutHero";
import { OurStory } from "@/components/sections/about/OurStory";
import { MissionValues } from "@/components/sections/about/MissionValues";
import { StatsSection } from "@/components/sections/about/StatsSection";
import { LeadershipSection } from "@/components/sections/about/LeadershipSection";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_TEAM_QUERY, SITE_SETTINGS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanityTeamMember, SanitySiteSettings } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "About Us | Award-Winning Auto Detailing Studio Nairobi",
  description:
    "Meet the team behind East Africa's premier auto detailing studio. Our story, mission & the passionate experts delivering flawless finishes in Nairobi, Kenya.",
  keywords: [
    "auto detailing studio Nairobi",
    "car care experts Kenya",
    "professional detailers Nairobi",
    "Ultra Shine Auto team",
    "award-winning auto body shop",
    "car detailing company Kenya",
    "vehicle care specialists Nairobi",
    "East Africa auto detailing",
  ],
  alternates: {
    canonical: "https://ultrashineauto.co.ke/about",
  },
  openGraph: {
    title: "About Ultra Shine Auto | Award-Winning Auto Detailing Nairobi",
    description: "Meet the team behind East Africa's premier auto detailing studio in Nairobi, Kenya.",
    url: "https://ultrashineauto.co.ke/about",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "The Ultra Shine Auto team in Nairobi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Ultra Shine Auto | Nairobi",
    description: "Meet the team behind East Africa's premier auto detailing studio.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function AboutPage() {
  const [team, siteSettings] = await Promise.all([
    sanityFetch<SanityTeamMember[]>({ query: ALL_TEAM_QUERY, tags: ["teamMember"] }),
    sanityFetch<SanitySiteSettings>({ query: SITE_SETTINGS_QUERY, tags: ["siteSettings"] }),
  ]);

  // Build stats array from siteSettings or fall back to static defaults
  const stats = siteSettings?.stats
    ? [
        { label: "Vehicles Detailed", value: siteSettings.stats.vehiclesTransformed ?? "1,000+" },
        { label: "Years Experience", value: siteSettings.stats.yearsExperience ?? "5+" },
        { label: "Customer Satisfaction", value: siteSettings.stats.customerSatisfaction ?? "95%" },
        { label: "Support Availability", value: siteSettings.stats.support ?? "24/7" },
      ]
    : [
        { label: "Vehicles Detailed", value: "1,000+" },
        { label: "Years Experience", value: "5+" },
        { label: "Customer Satisfaction", value: "95%" },
        { label: "Support Availability", value: "24/7" },
      ];

  const aboutHeroImageUrl = siteSettings?.aboutHeroImage
    ? urlFor(siteSettings.aboutHeroImage).width(1920).height(1080).url()
    : undefined;

  const storyImageUrl = siteSettings?.aboutStoryImage
    ? urlFor(siteSettings.aboutStoryImage).width(800).height(1000).url()
    : undefined;

  return (
    <main>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "About", href: "/about" }]} />
      <Breadcrumbs items={[{ label: "About", href: "/about" }]} />
      <AboutHero
        label={siteSettings?.aboutHeroLabel}
        title={siteSettings?.aboutHeroTitle}
        description={siteSettings?.aboutHeroDescription}
        imageUrl={aboutHeroImageUrl}
      />
      <OurStory
        paragraphs={siteSettings?.aboutStoryParagraphs}
        sectionLabel={siteSettings?.aboutStoryLabel}
        sectionTitle={siteSettings?.aboutStoryTitle}
        imageUrl={storyImageUrl}
      />
      <MissionValues
        values={siteSettings?.companyValues}
        sectionLabel={siteSettings?.valuesLabel}
        sectionTitle={siteSettings?.valuesTitle}
        sectionSubtitle={siteSettings?.valuesSubtitle}
      />
      <StatsSection stats={stats} />
      <LeadershipSection team={team ?? []} />
    </main>
  );
}
