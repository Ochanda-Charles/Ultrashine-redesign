"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

const paragraphs = [
  "Ultrashine Auto was born from a simple belief: every vehicle deserves to look its absolute best. What started as a one-man mobile detailing operation in Nairobi has grown into East Africa's most trusted auto detailing studio.",
  "Our journey began in 2018 when our founder Jose, armed with a passion for perfection and professional-grade equipment, started transforming vehicles one at a time. Word spread quickly — the attention to detail, the use of premium products, and the stunning results spoke for themselves.",
  "Today, we operate a state-of-the-art facility equipped with the latest in detailing technology. From multi-stage paint correction to self-healing PPF and ceramic coatings, we offer the full spectrum of vehicle protection and enhancement services.",
  "What hasn't changed is our commitment to excellence. Every vehicle that enters our studio receives the same meticulous care and attention that built our reputation from day one.",
];

export function OurStory() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const paras = containerRef.current?.querySelectorAll(".story-paragraph");
      if (!paras) return;

      paras.forEach((p, i) => {
        gsap.fromTo(
          p,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            delay: i * 0.15,
            scrollTrigger: {
              trigger: p,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      const img = containerRef.current?.querySelector(".story-image");
      if (img) {
        gsap.fromTo(
          img,
          { opacity: 0, x: 60 },
          {
            opacity: 1,
            x: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: img,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    },
    { scope: containerRef }
  );

  return (
    <section className="py-24 lg:py-32">
      <div ref={containerRef} className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Text column */}
          <div className="flex flex-col gap-6">
            <span className="text-sm font-semibold uppercase tracking-widest text-gold-400">
              Our Story
            </span>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
              Built on Passion,{" "}
              <span className="text-gold-400">Driven by Excellence</span>
            </h2>
            {paragraphs.map((text, i) => (
              <p
                key={i}
                className="story-paragraph text-charcoal-300 leading-relaxed opacity-0"
              >
                {text}
              </p>
            ))}
          </div>

          {/* Image column */}
          <div className="story-image relative overflow-hidden rounded-2xl opacity-0">
            <div className="aspect-[4/5] relative">
              <Image
                src="/images/services/paint-correction.jpg"
                alt="Ultrashine Auto workshop"
                fill
                className="object-cover"
              />
              {/* Gold accent border */}
              <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-gold-500/20" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
