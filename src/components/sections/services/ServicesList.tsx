"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { MessageCircle, Check } from "lucide-react";
import { buttonStyles } from "@/components/ui/Button";
import { urlFor } from "@/sanity/lib/image";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { buildWhatsAppURL, trackAction } from "@/lib/tracking";
import type { SanityService } from "@/sanity/lib/types";

gsap.registerPlugin(ScrollTrigger);

interface Props {
  services: SanityService[]
}

export function ServicesList({ services }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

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
    <section className="py-20 sm:py-24 lg:py-32">
      <div ref={containerRef} className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-16 sm:gap-20 lg:gap-28">
          {services.map((service, i) => {
            const isEven = i % 2 === 0;
            const serviceSlug = service.title.toLowerCase().replace(/\s+/g, "-");
            const whatsappHref = buildWhatsAppURL(
              WHATSAPP_NUMBER,
              `Hi! I'm interested in your ${service.title} service.`,
              serviceSlug,
            );

            return (
              <div
                key={service._id}
                className="service-row grid grid-cols-1 items-center gap-8 opacity-0 sm:gap-10 md:grid-cols-2 lg:gap-16"
              >
                {/* Image */}
                <div
                  className={`relative overflow-hidden rounded-2xl ${
                    isEven ? "md:order-1" : "md:order-2"
                  }`}
                >
                  <div className="aspect-[16/10] relative">
                    {service.image ? (
                      <Image
                        src={urlFor(service.image).width(800).height(500).url()}
                        alt={`${service.title} service at Ultra Shine Auto Nairobi`}
                        fill
                        className="object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full bg-charcoal-700" />
                    )}
                    <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
                  </div>
                </div>

                {/* Content */}
                <div className={isEven ? "md:order-2" : "md:order-1"}>
                  <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {service.title}
                  </h3>
                  <p className="mt-4 leading-relaxed text-charcoal-300">
                    {service.description}
                  </p>

                  {/* Features */}
                  {service.features?.length > 0 && (
                    <ul className="mt-6 grid grid-cols-1 gap-2 lg:grid-cols-2">
                      {service.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-2 text-sm text-charcoal-200"
                        >
                          <Check className="h-4 w-4 shrink-0 text-brand-400" strokeWidth={2} />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* CTA */}
                  <div className="mt-8">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${buttonStyles({ variant: "whatsapp", size: "md" })} w-full text-center sm:w-auto`}
                      onClick={() => trackAction("whatsapp_click", "services", service.title)}
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      Get a Quote
                    </a>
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
