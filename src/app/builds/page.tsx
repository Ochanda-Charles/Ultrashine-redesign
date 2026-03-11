import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Signature Builds | Performance Transformations by Ultra Shine Auto",
  description:
    "Explore Ultra Shine Auto's signature performance builds and transformations. From full engine builds to complete detailing overhauls in Nairobi.",
};

const signatureBuild = {
  slug: "/builds/b8",
  title: "B8.5 A5",
  subtitle: "Audi A5 Performance Sculpture",
  image: "/b81.jpg",
  stats: ["550 BHP", "750 NM", "4.0s 0–100", "7.9s 100–200"],
  description:
    "The definitive Ultrashine Signature Build — a 2.0 TFSI pushed to 550BHP with full exterior protection, show-car detailing, and carbon aero.",
};

export default function BuildsPage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative flex min-h-[70vh] items-end overflow-hidden pb-20 pt-32">
        <div className="absolute inset-0">
          <Image
            src={signatureBuild.image}
            alt={signatureBuild.title}
            fill
            priority
            className="object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/60 to-charcoal-900/40" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6">
          <span className="mb-4 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400">
            Our Builds
          </span>
          <h1 className="font-display text-4xl font-bold text-white sm:text-5xl lg:text-6xl">
            Built Different
          </h1>
          <p className="mt-3 max-w-xl text-lg text-charcoal-200">
            Performance builds and complete transformations — engineered with
            precision, finished with obsession.
          </p>
        </div>
      </section>

      {/* Signature Build Card */}
      <section className="py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400">
              Signature Build
            </span>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Featured <span className="text-gold-400">Project</span>
            </h2>
          </div>

          <Link
            href={signatureBuild.slug}
            className="group block overflow-hidden rounded-2xl border border-charcoal-700 bg-charcoal-800 transition-colors duration-300 hover:border-gold-500/30"
          >
            <div className="grid gap-0 lg:grid-cols-2">
              {/* Image */}
              <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[400px]">
                <Image
                  src={signatureBuild.image}
                  alt={signatureBuild.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-charcoal-800/40 lg:bg-gradient-to-r lg:from-transparent lg:to-charcoal-800" />
              </div>

              {/* Content */}
              <div className="flex flex-col justify-center p-8 lg:p-12">
                <span className="mb-2 inline-flex w-fit items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
                  Signature Build
                </span>

                <h3 className="mt-4 font-display text-3xl font-bold text-white lg:text-4xl">
                  {signatureBuild.title}
                </h3>
                <p className="mt-1 text-lg text-gold-400">
                  {signatureBuild.subtitle}
                </p>
                <p className="mt-4 text-charcoal-300">
                  {signatureBuild.description}
                </p>

                {/* Stats */}
                <div className="mt-6 flex flex-wrap gap-3">
                  {signatureBuild.stats.map((stat) => (
                    <span
                      key={stat}
                      className="rounded-lg border border-charcoal-600 bg-charcoal-700/50 px-3 py-1.5 font-mono text-sm text-white"
                    >
                      {stat}
                    </span>
                  ))}
                </div>

                {/* CTA */}
                <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-gold-400 transition-colors group-hover:text-gold-300">
                  View Full Build Story
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </div>
          </Link>
        </div>
      </section>
    </main>
  );
}
