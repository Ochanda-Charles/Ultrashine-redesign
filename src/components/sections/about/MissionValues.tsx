"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Gem, Heart, Lightbulb, ShieldCheck, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

gsap.registerPlugin(ScrollTrigger);

const iconMap: Record<string, LucideIcon> = { Gem, Heart, Lightbulb, ShieldCheck };

interface MissionValuesProps {
  values?: Array<{ title: string; description: string; icon?: string }>;
  sectionLabel?: string;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

const defaultValues = [
  { icon: Gem, title: "Quality", description: "We use only premium products and proven techniques. No shortcuts, no compromises — just flawless results on every vehicle." },
  { icon: Heart, title: "Satisfaction", description: "Your happiness drives everything we do. We go above and beyond to ensure every client leaves with a smile and a stunning vehicle." },
  { icon: Lightbulb, title: "Innovation", description: "We stay at the forefront of detailing technology, constantly adopting new products, techniques, and equipment to deliver the best." },
  { icon: ShieldCheck, title: "Integrity", description: "Honest pricing, transparent communication, and genuine care for your vehicle. We treat every car as if it were our own." },
];

export function MissionValues({ values: cmsValues, sectionLabel, sectionTitle, sectionSubtitle }: MissionValuesProps) {
  const values = cmsValues
    ? cmsValues.map((v) => ({ icon: (v.icon && iconMap[v.icon]) || Gem, title: v.title, description: v.description }))
    : defaultValues;
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const cards = containerRef.current?.querySelectorAll(".value-card");
      if (!cards) return;

      gsap.fromTo(
        cards,
        { opacity: 0, y: 50, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <section className="bg-charcoal-800/50 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          label={sectionLabel || "Our Values"}
          title={sectionTitle || "What Drives Us"}
          subtitle={sectionSubtitle || "Four pillars that guide every decision, every detail, and every vehicle we transform."}
        />

        <div ref={containerRef} className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {values.map((value) => (
            <Card
              key={value.title}
              className="value-card group opacity-0 transition-all duration-300 hover:border-brand-500/30"
            >
              <div className="mb-4 inline-flex rounded-xl bg-brand-500/10 p-3 transition-colors duration-300 group-hover:bg-brand-500/20">
                <value.icon className="h-7 w-7 text-brand-400" strokeWidth={1.5} />
              </div>
              <h3 className="mb-2 font-display text-lg font-bold text-white">
                {value.title}
              </h3>
              <p className="text-sm leading-relaxed text-charcoal-300">
                {value.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
