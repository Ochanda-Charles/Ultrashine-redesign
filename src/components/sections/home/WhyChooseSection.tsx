"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Shield, Award, Clock, Gem, Sparkles, Star, Heart, Zap, CheckCircle, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

gsap.registerPlugin(ScrollTrigger);

const iconMap: Record<string, LucideIcon> = {
  Shield, Award, Clock, Gem, Sparkles, Star, Heart, Zap, CheckCircle,
};

interface WhyChooseSectionProps {
  features?: Array<{ title: string; description: string; icon?: string }>;
  sectionLabel?: string;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

const defaultFeatures = [
  {
    icon: Shield,
    title: "Certified Professionals",
    description:
      "IDA & XPEL certified technicians delivering world-class results on every vehicle.",
  },
  {
    icon: Award,
    title: "Award-Winning Quality",
    description:
      "Recognized as East Africa's best detailing studio with multiple industry awards.",
  },
  {
    icon: Clock,
    title: "Meticulous Process",
    description:
      "Every vehicle receives a thorough multi-step process — no shortcuts, no compromises.",
  },
  {
    icon: Gem,
    title: "Premium Products",
    description:
      "We use only the finest ceramic coatings, PPF films, and detailing compounds available.",
  },
];

export function WhyChooseSection({ features: cmsFeatures, sectionLabel, sectionTitle, sectionSubtitle }: WhyChooseSectionProps) {
  const features = cmsFeatures
    ? cmsFeatures.map((f) => ({
        icon: (f.icon && iconMap[f.icon]) || Shield,
        title: f.title,
        description: f.description,
      }))
    : defaultFeatures;
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const cards = containerRef.current?.querySelectorAll(".feature-card");
      if (!cards) return;

      gsap.fromTo(
        cards,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.15,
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
    <section className="bg-cream-50/[0.03] py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          label={sectionLabel || "Why Ultrashine"}
          title={sectionTitle || "Detailing, Elevated"}
          subtitle={sectionSubtitle || "We combine cutting-edge technology with obsessive attention to detail to deliver results that exceed expectations."}
        />

        <div ref={containerRef} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title} className="feature-card opacity-0">
              <feature.icon className="mb-4 h-8 w-8 text-brand-400" strokeWidth={1.5} />
              <h3 className="mb-2 font-display text-lg font-bold text-white">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-charcoal-300">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
