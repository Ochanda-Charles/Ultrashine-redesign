import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { sanityFetch } from "@/sanity/lib/fetch";
import { BUILD_BY_SLUG_QUERY, ALL_BUILDS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import { BuildHero } from "@/components/sections/builds/BuildHero";
import { BuildStory } from "@/components/sections/builds/BuildStory";
import { MultiAngleShowcase } from "@/components/sections/builds/MultiAngleShowcase";
import { TechSpecs } from "@/components/sections/builds/TechSpecs";
import { DynoResults } from "@/components/sections/builds/DynoResults";
import { BuildGallery } from "@/components/sections/builds/BuildGallery";
import { BuildCTA } from "@/components/sections/builds/BuildCTA";
import { BuildFeaturedVideo } from "@/components/sections/builds/BuildFeaturedVideo";
import type { SanityBuild } from "@/sanity/lib/types";
import { DEFAULT_OG_IMAGE } from "@/lib/constants";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const builds = await sanityFetch<SanityBuild[]>({
    query: ALL_BUILDS_QUERY,
    tags: ["build"],
  });
  return (builds ?? []).map((b) => ({ slug: b.slug.current }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const build = await sanityFetch<SanityBuild>({
    query: BUILD_BY_SLUG_QUERY,
    params: { slug },
    tags: ["build"],
  });
  if (!build) return {};
  const title = `${build.title}${build.nickname ? ` ${build.nickname}` : ""} Build`;
  const description = build.subtitle ?? `A signature custom car build by Ultra Shine Auto, Nairobi.`;
  const imageUrl = build.heroImage
    ? urlFor(build.heroImage).width(1200).height(630).url()
    : DEFAULT_OG_IMAGE;
  return {
    title,
    description,
    keywords: ["custom car builds Nairobi", "vehicle modification Kenya", build.title, build.tag ?? "performance build"].filter(Boolean),
    alternates: { canonical: `https://ultrashineauto.co.ke/builds/${slug}` },
    openGraph: {
      title: `${title} | Ultra Shine Auto`,
      description,
      url: `https://ultrashineauto.co.ke/builds/${slug}`,
      type: "article",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: `${build.title} build by Ultra Shine Auto` }],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: `${title} | Ultra Shine Auto`,
      description,
      images: [imageUrl],
    },
  };
}

function buildHeroStats(stats?: SanityBuild["stats"]) {
  if (!stats) return undefined;
  const result: Array<{ value: string; unit: string; label: string }> = [];
  if (stats.bhp) result.push({ value: String(stats.bhp), unit: "BHP", label: "Peak Power" });
  if (stats.torque) result.push({ value: String(stats.torque), unit: "NM", label: "Peak Torque" });
  if (stats.zeroToHundred) result.push({ value: String(stats.zeroToHundred), unit: "s", label: "0–100 km/h" });
  if (stats.hundredToTwoHundred) result.push({ value: String(stats.hundredToTwoHundred), unit: "s", label: "100–200 km/h" });
  return result.length > 0 ? result : undefined;
}

export default async function BuildPage({ params }: Props) {
  const { slug } = await params;
  const build = await sanityFetch<SanityBuild>({
    query: BUILD_BY_SLUG_QUERY,
    params: { slug },
    tags: ["build"],
  });

  if (!build) notFound();

  // Prepare image URLs for client components
  const heroImageUrl = build.heroImage
    ? urlFor(build.heroImage).width(1920).height(1080).url()
    : undefined;

  const angleShowcaseData = build.angleShowcase
    ?.filter((a) => a.image?.asset)
    .map((a) => ({
      src: urlFor(a.image).width(1920).height(1080).url(),
      label: a.label,
      caption: a.label,
    }));

  const galleryData = build.gallery
    ?.filter((img) => img?.asset)
    .map((img, i) => ({
      src: urlFor(img).width(800).height(800).url(),
      alt: `${build.title} — photo ${i + 1}`,
    }));

  // Pick images for the story section — prefer gallery, fall back to angle showcase
  const storyImages =
    galleryData && galleryData.length >= 4
      ? galleryData.slice(0, 4).map((g) => g.src)
      : angleShowcaseData && angleShowcaseData.length > 0
        ? angleShowcaseData.map((a) => a.src)
        : undefined;

  return (
    <main>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Builds", href: "/builds" }, { name: build.title, href: `/builds/${slug}` }]} />
      <Breadcrumbs items={[{ label: "Builds", href: "/builds" }, { label: build.title, href: `/builds/${slug}` }]} />
      <BuildHero
        title={build.title}
        subtitle={build.subtitle}
        tag={build.tag}
        imageUrl={heroImageUrl}
        stats={buildHeroStats(build.stats)}
      />
      <BuildStory storyBlocks={build.storyBlocks} images={storyImages} />
      <MultiAngleShowcase angles={angleShowcaseData} />
      <TechSpecs specTabs={build.specTabs} />
      <DynoResults dynoStats={build.dynoStats} />
      <BuildGallery images={galleryData} title={build.title} />
      {build.featuredVideoUrl && (
        <BuildFeaturedVideo videoUrl={build.featuredVideoUrl} title={build.title} />
      )}
      <BuildCTA />
    </main>
  );
}
