"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { buttonStyles } from "@/components/ui/Button";
import { urlFor } from "@/sanity/lib/image";
import type { SanityBuild } from "@/sanity/lib/types";

gsap.registerPlugin(ScrollTrigger);

const performanceStats = [
  { label: "Services Performed", value: 4, suffix: "" },
  { label: "Hours of Work", value: 72, suffix: "+" },
  { label: "Correction Stages", value: 3, suffix: "" },
  { label: "Year Warranty", value: 10, suffix: "" },
];

interface Props {
  build: SanityBuild | null
}

export function FeaturedBuildSection({ build }: Props) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!imageRef.current) return;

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

  const title = build?.title ?? "The M4 Masterpiece";
  const subtitle = build?.subtitle ?? "2023 BMW M4 Competition";
  const slug = build?.slug?.current ?? "b8";
  const imageSrc = build?.heroImage
    ? urlFor(build.heroImage).width(700).height(520).url()
    : "/ultrashine_transparent.png";

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-charcoal-900 py-20 sm:py-24 lg:py-32">
      {/* Watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="whitespace-nowrap font-display text-[10rem] font-bold uppercase leading-none text-white opacity-[0.02] lg:text-[16rem]">
          MUTETEZI
        </span>
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:gap-12 sm:px-6 md:grid-cols-2">
        {/* Left: dramatic car image */}
        <div className="overflow-hidden rounded-2xl">
          <div ref={imageRef} className="will-change-transform">
            <Image
              src={imageSrc}
              alt={`${title} — signature build by Ultra Shine Auto Nairobi`}
              width={700}
              height={500}
              className="h-[300px] w-full object-cover sm:h-[400px] lg:h-[520px]"
            />
          </div>
        </div>

        {/* Right: stats and copy */}
        <div className="build-content opacity-0">
          <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-brand-400">
            Featured Build
          </span>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl">
            {title}
          </h2>
          <p className="mt-2 text-lg text-charcoal-300">{subtitle}</p>

          {/* Performance numbers */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:mt-8 sm:gap-6">
            {performanceStats.map((stat) => (
              <div key={stat.label}>
                <span className="font-mono text-2xl font-bold text-brand-400 sm:text-3xl">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </span>
                <p className="mt-1 text-sm text-charcoal-400">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              href={`/builds/${slug}`}
              className={`${buttonStyles({ variant: "outline", size: "lg" })} group`}
            >
              Explore This Build Story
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
