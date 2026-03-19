"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { User } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { urlFor } from "@/sanity/lib/image";
import type { SanityTeamMember } from "@/sanity/lib/types";

gsap.registerPlugin(ScrollTrigger);

interface Props {
  team: SanityTeamMember[]
}

export function LeadershipSection({ team }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const cards = containerRef.current?.querySelectorAll(".team-card");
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
    <section className="bg-charcoal-800/50 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          label="The Team"
          title="Meet Our Leaders"
          subtitle="The passionate professionals behind every flawless finish."
        />

        <div ref={containerRef} className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
          {team.map((member) => (
            <div
              key={member._id}
              className="team-card group overflow-hidden rounded-2xl border border-charcoal-700 bg-charcoal-800 opacity-0 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/30 hover:shadow-xl hover:shadow-brand-500/5"
            >
              {/* Photo */}
              <div className="relative flex h-56 items-center justify-center overflow-hidden bg-charcoal-700 sm:h-72">
                {member.photo ? (
                  <Image
                    src={urlFor(member.photo).width(400).height(288).url()}
                    alt={member.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <User className="h-20 w-20 text-charcoal-500" strokeWidth={1} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-800 via-transparent to-transparent" />
              </div>

              {/* Info */}
              <div className="p-6">
                <h3 className="font-display text-xl font-bold text-white">
                  {member.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-brand-400">
                  {member.role}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-300">
                  {member.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
