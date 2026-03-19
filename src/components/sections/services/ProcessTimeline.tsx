"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MessageSquare, Calculator, Wrench, CheckCircle, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

gsap.registerPlugin(ScrollTrigger);

const iconMap: Record<string, LucideIcon> = { MessageSquare, Calculator, Wrench, CheckCircle };

interface ProcessTimelineProps {
  steps?: Array<{ title: string; description: string; icon?: string }>;
  sectionLabel?: string;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

const defaultSteps = [
  { icon: MessageSquare, title: "Consultation", description: "We assess your vehicle's condition and discuss your goals to recommend the best services." },
  { icon: Calculator, title: "Quote", description: "You receive a transparent, detailed quote with no hidden fees — tailored to your vehicle." },
  { icon: Wrench, title: "Execution", description: "Our certified technicians get to work using premium products and proven techniques." },
  { icon: CheckCircle, title: "Quality Check", description: "Every inch is inspected under studio lighting before your vehicle is returned to perfection." },
];

export function ProcessTimeline({ steps: cmsSteps, sectionLabel, sectionTitle, sectionSubtitle }: ProcessTimelineProps) {
  const steps = cmsSteps
    ? cmsSteps.map((s) => ({ icon: (s.icon && iconMap[s.icon]) || Wrench, title: s.title, description: s.description }))
    : defaultSteps;
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const line = containerRef.current?.querySelector(".timeline-line-fill");
      const items = containerRef.current?.querySelectorAll(".timeline-step");
      if (!line || !items) return;

      // Animate the connecting line
      gsap.fromTo(
        line,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.2,
          ease: "power3.inOut",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Animate each step
      gsap.fromTo(
        items,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.2,
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <section className="py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          label={sectionLabel || "How It Works"}
          title={sectionTitle || "Our Process"}
          subtitle={sectionSubtitle || "A seamless four-step journey from consultation to a flawless finish."}
        />

        <div ref={containerRef} className="relative">
          {/* Connecting line — horizontal on desktop */}
          <div className="absolute left-0 right-0 top-16 hidden h-0.5 bg-charcoal-700 lg:block">
            <div className="timeline-line-fill h-full origin-left bg-brand-500/40" />
          </div>

          {/* Connecting line — vertical on mobile/tablet */}
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 bg-charcoal-700 sm:left-1/4 lg:hidden" />

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="timeline-step relative flex flex-col items-center text-center opacity-0"
              >
                {/* Step number + icon circle */}
                <div className="relative z-10 mb-4 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-charcoal-700 bg-charcoal-800 transition-colors duration-300 hover:border-brand-500/30 sm:mb-6 sm:h-32 sm:w-32">
                  <span className="mb-1 text-xs font-bold text-brand-400">
                    0{i + 1}
                  </span>
                  <step.icon className="h-8 w-8 text-brand-400" strokeWidth={1.5} />
                </div>

                <h3 className="font-display text-lg font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-charcoal-300">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
