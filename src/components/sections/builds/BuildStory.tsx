"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface StoryBlock {
  label: string;
  paragraphs: string[];
  highlights: string[];
}

const storyBlocks: StoryBlock[] = [
  {
    label: "The Vision",
    paragraphs: [
      "The B8.5 A5 arrived at Ultrashine Auto as a clean, understated coupe — and left as a 550-horsepower performance sculpture. This wasn’t a bolt-on project. Every modification was deliberate, engineered for maximum impact with OEM-level integration.",
      "The brief was simple: build the fastest, most refined B8 platform A5 in East Africa without sacrificing daily usability. Every component was hand-selected for synergy — no compromise, no shortcuts.",
    ],
    highlights: [
      "550-horsepower",
      "performance sculpture",
      "fastest",
      "no compromise",
    ],
  },
  {
    label: "Drivetrain",
    paragraphs: [
      "At the heart of this build sits a fully built 2.0 TFSI pushing 550BHP and 750NM through Audi’s legendary quattro all-wheel-drive system. A hybrid turbo setup with upgraded internals, forged pistons, and strengthened rods delivers relentless power across the entire rev range.",
      "The DSG gearbox was rebuilt with an upgraded clutch pack and TCU tune for lightning-fast shifts under full load. The result: a four-second 0–100 sprint and a 100–200 time that embarrasses cars costing three times as much.",
    ],
    highlights: [
      "550BHP",
      "750NM",
      "quattro",
      "hybrid turbo",
      "four-second",
    ],
  },
  {
    label: "Exterior",
    paragraphs: [
      "The bodywork received Ultrashine’s signature multi-stage paint correction before being sealed under a full-body XPEL Ultimate Plus PPF wrap. Over that, a Ceramic Pro 9H coating delivers a depth of gloss that stops people in their tracks.",
      "Subtle aero enhancements — a carbon fiber front splitter, mirror caps, rear diffuser, and a low-profile spoiler — complete the look without turning the car into a caricature. Aggressive, but composed.",
    ],
    highlights: [
      "XPEL Ultimate Plus",
      "Ceramic Pro 9H",
      "carbon fiber",
      "Aggressive, but composed",
    ],
  },
  {
    label: "The Ultrashine Touch",
    paragraphs: [
      "Every surface was treated. The engine bay was detailed to show-car standard. The wheels received dedicated ceramic coating. The interior was deep-cleaned, leather-treated, and finished with ceramic protection.",
      "This is what happens when detailing meets engineering — a machine that performs as flawlessly as it looks. The B8.5 A5 is the definitive Ultrashine Signature Build.",
    ],
    highlights: [
      "show-car standard",
      "detailing meets engineering",
      "definitive Ultrashine Signature Build",
    ],
  },
];

function highlightText(text: string, highlights: string[]): React.ReactNode {
  let result: (string | React.JSX.Element)[] = [text];

  highlights.forEach((phrase) => {
    const next: (string | React.JSX.Element)[] = [];
    result.forEach((segment) => {
      if (typeof segment !== "string") {
        next.push(segment);
        return;
      }
      const lowerPhrase = phrase.toLowerCase();
      let remaining = segment;
      let keyIdx = 0;
      while (remaining.length > 0) {
        const idx = remaining.toLowerCase().indexOf(lowerPhrase);
        if (idx === -1) {
          next.push(remaining);
          break;
        }
        if (idx > 0) next.push(remaining.slice(0, idx));
        next.push(
          <span key={`${phrase}-${keyIdx++}`} className="font-semibold text-gold-400">
            {remaining.slice(idx, idx + phrase.length)}
          </span>
        );
        remaining = remaining.slice(idx + phrase.length);
      }
    });
    result = next;
  });

  return result;
}

export function BuildStory() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const blocks = containerRef.current?.querySelectorAll(".story-block");
      if (!blocks) return;

      blocks.forEach((block) => {
        const label = block.querySelector(".story-label");
        const lines = block.querySelectorAll(".story-line");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: block,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        });

        if (label) {
          tl.fromTo(
            label,
            { opacity: 0, x: -30 },
            { opacity: 1, x: 0, duration: 0.6, ease: "power3.out" }
          );
        }

        lines.forEach((line) => {
          tl.fromTo(
            line,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
            `-=${0.5}`
          );
        });
      });
    },
    { scope: containerRef }
  );

  return (
    <section className="py-24 lg:py-32">
      <div ref={containerRef} className="mx-auto max-w-4xl px-6">
        {/* Section intro */}
        <div className="mb-16 text-center">
          <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-gold-400">
            The Build Story
          </span>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Every Detail, <span className="text-gold-400">Intentional</span>
          </h2>
        </div>

        {/* Story blocks */}
        <div className="space-y-16 lg:space-y-20">
          {storyBlocks.map((block, i) => (
            <div key={block.label} className="story-block">
              <div className="story-label mb-6 flex items-center gap-4 opacity-0">
                <span className="font-mono text-sm text-gold-500">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-gold-500/50 to-transparent" />
                <span className="text-sm font-semibold uppercase tracking-widest text-gold-400">
                  {block.label}
                </span>
              </div>
              {block.paragraphs.map((para, j) => (
                <p
                  key={j}
                  className="story-line mb-4 text-lg leading-relaxed text-charcoal-200 opacity-0 last:mb-0"
                >
                  {highlightText(para, block.highlights)}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
