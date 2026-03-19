import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
import type { SanityBuild } from "@/sanity/lib/types";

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
  return {
    title: `${build.title}${build.nickname ? ` ${build.nickname}` : ""} | Ultra Shine Auto`,
    description: build.subtitle ?? `A signature build by Ultra Shine Auto.`,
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

  const angleShowcaseData = build.angleShowcase?.map((a) => ({
    src: urlFor(a.image).width(1920).height(1080).url(),
    label: a.label,
    caption: a.label,
  }));

  const galleryData = build.gallery?.map((img, i) => ({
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
      <BuildHero
        title={build.title}
        subtitle={build.subtitle}
        tag={build.tag}
        imageUrl={heroImageUrl}
        stats={buildHeroStats(build.stats)}
      />
      {build.storyBlocks && build.storyBlocks.length > 0 && (
        <BuildStory storyBlocks={build.storyBlocks} images={storyImages} />
      )}
      {angleShowcaseData && angleShowcaseData.length > 0 && (
        <MultiAngleShowcase angles={angleShowcaseData} />
      )}
      {build.specTabs && build.specTabs.length > 0 && (
        <TechSpecs specTabs={build.specTabs} />
      )}
      {build.dynoStats && build.dynoStats.length > 0 && (
        <DynoResults dynoStats={build.dynoStats} />
      )}
      {galleryData && galleryData.length > 0 && (
        <BuildGallery images={galleryData} title={build.title} />
      )}
      <BuildCTA />
    </main>
  );
}
