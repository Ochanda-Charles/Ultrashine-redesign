"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

interface StoryBlock {
  label: string;
  paragraphs: string[];
  highlights: string[];
}

interface BuildStoryProps {
  storyBlocks?: StoryBlock[];
  images?: string[];
}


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
          <span
            key={`${phrase}-${keyIdx++}`}
            className="font-semibold text-brand-400"
          >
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

export function BuildStory({ storyBlocks, images }: BuildStoryProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  if (!storyBlocks || storyBlocks.length === 0) return null;

  const blocks: StoryBlock[] = storyBlocks;
  const blockImages = images && images.length > 0 ? images : [];

  useGSAP(
    () => {
      const storyEls =
        containerRef.current?.querySelectorAll(".story-block");
      if (!storyEls) return;

      storyEls.forEach((block) => {
        const label = block.querySelector(".story-label");
        const quote = block.querySelector(".story-quote");
        const lines = block.querySelectorAll(".story-line");
        const img = block.querySelector(".story-image");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: block,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        });

        if (label) {
          tl.fromTo(
            label,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
            0
          );
        }

        if (quote) {
          tl.fromTo(
            quote,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
            0.1
          );
        }

        lines.forEach((line, j) => {
          tl.fromTo(
            line,
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
            0.15 + j * 0.1
          );
        });

        if (img) {
          tl.fromTo(
            img,
            { opacity: 0, y: 30, scale: 1.02 },
            { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out" },
            0.2
          );
        }
      });
    },
    { scope: containerRef }
  );

  return (
    <section className="py-16 sm:py-20 lg:py-28">
      <div ref={containerRef}>
        {/* Section intro */}
        <div className="mx-auto mb-14 max-w-3xl px-4 text-center sm:mb-16 sm:px-6 lg:mb-20">
          <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-brand-400 sm:text-sm">
            The Build Story
          </span>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl lg:text-5xl">
            Every Detail,{" "}
            <span className="text-brand-400">Intentional</span>
          </h2>
        </div>

        {/* Story blocks — editorial flow */}
        <div className="space-y-0">
          {blocks.map((block, i) => {
            const imageUrl = blockImages.length > 0 ? blockImages[i % blockImages.length] : null;
            // Pick the longest highlight as the pull quote
            const pullQuote = [...block.highlights].sort(
              (a, b) => b.length - a.length
            )[0];

            return (
              <div key={block.label} className="story-block">
                {/* ── Text block ── */}
                <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
                  {/* Label with number */}
                  <div className="story-label mb-6 flex items-center gap-3 opacity-0 sm:mb-8">
                    <span className="font-mono text-xs text-brand-500 sm:text-sm">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="h-px w-8 bg-brand-500/40 sm:w-12" />
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400 sm:text-sm">
                      {block.label}
                    </span>
                  </div>

                  {/* Pull quote — large accent text */}
                  <blockquote className="story-quote mb-6 opacity-0 sm:mb-8">
                    <p className="font-display text-xl font-bold leading-snug text-white sm:text-2xl lg:text-3xl">
                      &ldquo;{pullQuote}&rdquo;
                    </p>
                  </blockquote>

                  {/* Body paragraphs */}
                  {block.paragraphs.map((para, j) => (
                    <p
                      key={j}
                      className="story-line mb-4 text-sm leading-relaxed text-charcoal-300 opacity-0 last:mb-0 sm:text-base lg:text-lg lg:leading-relaxed"
                    >
                      {highlightText(para, block.highlights)}
                    </p>
                  ))}
                </div>

                {/* ── Interstitial image ── */}
                {imageUrl && i < blocks.length - 1 && (
                  <div className="story-image mx-auto max-w-5xl px-4 opacity-0 sm:px-6">
                    <div className="relative aspect-[21/9] overflow-hidden rounded-xl sm:rounded-2xl">
                      <Image
                        src={imageUrl}
                        alt={block.label}
                        fill
                        className="object-cover"
                      />
                      {/* Vignette */}
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/50 via-transparent to-charcoal-900/20" />
                      <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/[0.08] sm:rounded-2xl" />

                      {/* Small label overlay in corner */}
                      <div className="absolute bottom-3 right-3 rounded-md bg-charcoal-900/60 px-2.5 py-1 backdrop-blur-sm sm:bottom-4 sm:right-4 sm:px-3 sm:py-1.5">
                        <span className="font-mono text-[10px] text-charcoal-300 sm:text-xs">
                          {String(i + 1).padStart(2, "0")} /{" "}
                          {String(blocks.length).padStart(2, "0")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Last block gets a final image below */}
                {imageUrl && i === blocks.length - 1 && (
                  <div className="story-image mx-auto max-w-5xl px-4 opacity-0 sm:px-6">
                    <div className="relative aspect-[21/9] overflow-hidden rounded-xl sm:rounded-2xl">
                      <Image
                        src={imageUrl}
                        alt={block.label}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/50 via-transparent to-charcoal-900/20" />
                      <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/[0.08] sm:rounded-2xl" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
