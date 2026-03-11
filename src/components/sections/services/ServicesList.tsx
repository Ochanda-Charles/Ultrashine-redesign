"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { MessageCircle, Check } from "lucide-react";
import { services, contactInfo } from "@/data/site-data";
import { buttonStyles } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

export function ServicesList() {
  const containerRef = useRef<HTMLDivElement>(null);
  const whatsapp = contactInfo.socials.find((s) => s.platform === "WhatsApp");

  useGSAP(
    () => {
      const cards = containerRef.current?.querySelectorAll(".service-row");
      if (!cards) return;

      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 60 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    },
    { scope: containerRef }
  );

  return (
    <section className="py-24 lg:py-32">
      <div ref={containerRef} className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-20 lg:gap-28">
          {services.map((service, i) => {
            const isEven = i % 2 === 0;

            return (
              <div
                key={service.id}
                className="service-row grid grid-cols-1 items-center gap-10 opacity-0 lg:grid-cols-2 lg:gap-16"
              >
                {/* Image */}
                <div
                  className={`relative overflow-hidden rounded-2xl ${
                    isEven ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div className="aspect-[16/10] relative">
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      className="object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
                  </div>
                </div>

                {/* Content */}
                <div className={isEven ? "lg:order-2" : "lg:order-1"}>
                  <span className="mb-2 inline-block text-xs font-semibold uppercase tracking-widest text-gold-400">
                    {service.tagline}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {service.title}
                  </h3>
                  <p className="mt-4 leading-relaxed text-charcoal-300">
                    {service.description}
                  </p>

                  {/* Features */}
                  <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {service.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-2 text-sm text-charcoal-200"
                      >
                        <Check className="h-4 w-4 shrink-0 text-gold-400" strokeWidth={2} />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {/* Price + CTA */}
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href={`${whatsapp?.url}?text=${encodeURIComponent(
                        `Hi! I'm interested in your ${service.title} service.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonStyles({ variant: "whatsapp", size: "md" })}
                    >
                      <MessageCircle className="h-4 w-4" />
                      Get a Quote
                    </a>
                    <span className="text-sm font-medium text-charcoal-400">
                      {service.priceRange}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
