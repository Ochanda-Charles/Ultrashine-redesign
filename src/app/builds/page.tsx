import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { sanityFetch } from "@/sanity/lib/fetch";
import { ALL_BUILDS_QUERY } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { SanityBuild } from "@/sanity/lib/types";
import { DEFAULT_OG_IMAGE } from "@/lib/constants";
import { BuildsShowcase } from "@/components/sections/builds/BuildsShowcase";

export const metadata: Metadata = {
  title: "Custom Car Builds Nairobi | Performance Transformations",
  description:
    "Explore signature performance builds & vehicle modifications by Ultra Shine Auto Nairobi. From engine builds to complete overhauls across East Africa. View our work!",
  keywords: [
    "custom car builds Nairobi",
    "vehicle modification Kenya",
    "performance car builds East Africa",
    "car transformation Nairobi",
    "engine builds Kenya",
    "signature builds Ultra Shine",
    "auto performance upgrades Nairobi",
    "vehicle overhaul Kenya",
  ],
  alternates: {
    canonical: "https://ultrashineauto.co.ke/builds",
  },
  openGraph: {
    title: "Custom Car Builds Nairobi | Ultra Shine Auto",
    description: "Explore signature performance builds and vehicle modifications by Ultra Shine Auto in Nairobi, Kenya.",
    url: "https://ultrashineauto.co.ke/builds",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Custom car builds by Ultra Shine Auto Nairobi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom Car Builds Nairobi | Ultra Shine Auto",
    description: "Signature performance builds and vehicle modifications in Nairobi, Kenya.",
    images: [DEFAULT_OG_IMAGE],
  },
};

interface GridCard {
  id: string;
  title: string;
  subtitle?: string;
  tag?: string;
  slug: string;
  imgSrc: string;
  stats: string[];
}

function formatStats(stats?: { bhp?: number; torque?: number; zeroToHundred?: number; hundredToTwoHundred?: number }): string[] {
  if (!stats) return [];
  const labels: string[] = [];
  if (stats.bhp) labels.push(`${stats.bhp} BHP`);
  if (stats.torque) labels.push(`${stats.torque} NM`);
  if (stats.zeroToHundred) labels.push(`${stats.zeroToHundred}s 0\u2013100`);
  if (stats.hundredToTwoHundred)
    labels.push(`${stats.hundredToTwoHundred}s 100\u2013200`);
  return labels;
}

export default async function BuildsPage() {
  const sanityBuilds = await sanityFetch<SanityBuild[]>({
    query: ALL_BUILDS_QUERY,
    tags: ["build"],
  });

  const allBuilds = sanityBuilds ?? [];

  // Build carousel slides from CMS only
  const carouselBuilds = allBuilds.map((build) => ({
    _id: build._id,
    title: build.title,
    slug: build.slug.current,
    subtitle: build.subtitle,
    nickname: build.nickname,
    heroImageUrl: build.heroImage
      ? urlFor(build.heroImage).width(1920).height(1080).url()
      : "/images/build-hero.jpg",
    tag: build.tag,
    stats: build.stats,
  }));

  // Grid cards from CMS only
  const gridCards: GridCard[] = allBuilds.map((build) => ({
    id: build._id,
    title: build.title,
    subtitle: build.subtitle,
    tag: build.tag,
    slug: `/builds/${build.slug.current}`,
    imgSrc: build.heroImage
      ? urlFor(build.heroImage).width(900).height(600).url()
      : "/images/build-hero.jpg",
    stats: formatStats(build.stats),
  }));

  // Alternate wide/narrow pattern for the grid
  const colSpans = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

  return (
    <main>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Builds", href: "/builds" }]} />
      <Breadcrumbs items={[{ label: "Builds", href: "/builds" }]} />
      {/* Full-screen immersive carousel */}
      <BuildsShowcase builds={carouselBuilds} />

      {/* Portfolio grid */}
      <section className="relative overflow-hidden py-24 lg:py-32">
        {/* Ambient glow */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(231,76,60,0.03) 0%, transparent 50%)",
          }}
        />

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-[0.3em] text-brand-400">
              Portfolio
            </span>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl md:text-5xl lg:text-6xl">
              All <span className="text-brand-400">Builds</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-charcoal-300">
              Each project is a collaboration between precision engineering and
              obsessive attention to detail.
            </p>
          </div>

          {/* Masonry-style alternating grid */}
          <div className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-12">
            {gridCards.map((card, i) => {
              const span = colSpans[i % colSpans.length];

              return (
                <Link
                  key={card.id}
                  href={card.slug}
                  className={`group relative overflow-hidden rounded-2xl border border-charcoal-700/50 transition-all duration-700 hover:border-brand-500/30 ${span}`}
                >
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Image
                      src={card.imgSrc}
                      alt={card.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 60vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/40 to-transparent" />

                    {/* Hover glow */}
                    <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-brand-400/10 blur-3xl opacity-0 transition-opacity duration-700 group-hover:opacity-100" />

                    <div className="absolute bottom-0 left-0 w-full p-6 lg:p-8">
                      <h3 className="font-display text-2xl font-bold text-white lg:text-3xl">
                        {card.title}
                      </h3>
                      {card.subtitle && (
                        <p className="mt-1 text-sm text-charcoal-200 line-clamp-1">
                          {card.subtitle}
                        </p>
                      )}
                      {card.stats.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {card.stats.map((stat) => (
                            <span
                              key={stat}
                              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs text-white backdrop-blur-sm"
                            >
                              {stat}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-4 flex items-center gap-3">
                        {card.tag && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-400 backdrop-blur-sm">
                            <span className="h-1 w-1 rounded-full bg-brand-400" />
                            {card.tag}
                          </span>
                        )}
                        <span className="flex items-center gap-2 text-sm font-semibold text-brand-400 opacity-0 transition-all duration-300 -translate-x-2 group-hover:translate-x-0 group-hover:opacity-100">
                          View Build Story
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
