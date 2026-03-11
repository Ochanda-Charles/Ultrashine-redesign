"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { builds } from "@/data/site-data";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { buttonStyles } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

const featuredBuild = builds[3]; // BMW M4 — "The M4 Masterpiece"

const performanceStats = [
  { label: "Services Performed", value: 4, suffix: "" },
  { label: "Hours of Work", value: 72, suffix: "+" },
  { label: "Correction Stages", value: 3, suffix: "" },
  { label: "Year Warranty", value: 10, suffix: "" },
];

export function FeaturedBuildSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!imageRef.current) return;

      // Parallax on the image
      gsap.to(imageRef.current, {
        yPercent: -15,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      // Fade in the right content
      const rightContent = sectionRef.current?.querySelector(".build-content");
      if (rightContent) {
        gsap.fromTo(
          rightContent,
          { opacity: 0, x: 40 },
          {
            opacity: 1,
            x: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 60%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-charcoal-900 py-24 lg:py-32">
      {/* Watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="whitespace-nowrap font-display text-[10rem] font-bold uppercase leading-none text-white opacity-[0.02] lg:text-[16rem]">
          MUTETEZI
        </span>
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-2">
        {/* Left: dramatic car image */}
        <div className="overflow-hidden rounded-2xl">
          <div ref={imageRef} className="will-change-transform">
            <Image
              src={featuredBuild.afterImage}
              alt={featuredBuild.vehicle}
              width={700}
              height={500}
              className="h-[400px] w-full object-cover lg:h-[520px]"
            />
          </div>
        </div>

        {/* Right: stats and copy */}
        <div className="build-content opacity-0">
          <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400">
            Featured Build
          </span>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            {featuredBuild.title}
          </h2>
          <p className="mt-2 text-lg text-charcoal-300">{featuredBuild.vehicle}</p>
          <p className="mt-4 max-w-md leading-relaxed text-charcoal-400">
            {featuredBuild.description}
          </p>

          {/* Performance numbers */}
          <div className="mt-8 grid grid-cols-2 gap-6">
            {performanceStats.map((stat) => (
              <div key={stat.label}>
                <span className="font-mono text-3xl font-bold text-gold-400">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </span>
                <p className="mt-1 text-sm text-charcoal-400">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              href="/builds/bmw-m4-full-detail"
              className={`${buttonStyles({ variant: "outline", size: "lg" })} group`}
            >
              Explore Build
              <span className="inline-block transition-transform group-hover:translate-x-1">
                &rarr;
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
