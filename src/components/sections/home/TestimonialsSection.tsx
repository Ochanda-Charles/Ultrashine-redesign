"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { SanityTestimonial } from "@/sanity/lib/types";

interface Props {
  testimonials: SanityTestimonial[]
  sectionLabel?: string
  sectionTitle?: string
}

const ROTATE_MS = 6000;

export function TestimonialsSection({ testimonials, sectionLabel, sectionTitle }: Props) {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);

  const goTo = useCallback(
    (index: number) => {
      if (testimonials.length === 0) return;
      const n = testimonials.length;
      setCurrent(((index % n) + n) % n);
    },
    [testimonials.length]
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  useEffect(() => {
    if (isPaused || testimonials.length <= 1) return;
    const id = setInterval(() => {
      setCurrent((i) => (i + 1) % testimonials.length);
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, [isPaused, testimonials.length]);

  if (testimonials.length === 0) return null;

  const testimonial = testimonials[current];
  const starCount = Math.max(1, Math.min(5, testimonial.rating ?? 5));

  return (
    <section className="bg-charcoal-900 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
        <SectionHeading
          label={sectionLabel || "Testimonials"}
          title={sectionTitle || "What Our Clients Say"}
        />

        <div
          ref={regionRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Client testimonials"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(e) => {
            if (!regionRef.current?.contains(e.relatedTarget as Node)) {
              setIsPaused(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              prev();
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              next();
            }
          }}
          className="relative mt-6 min-h-[220px] sm:mt-8 sm:min-h-[260px]"
        >
          {/* Large quotation mark */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 font-display text-[6rem] leading-none text-brand-400/10 sm:text-[10rem]"
          >
            &ldquo;
          </span>

          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              aria-live="polite"
              aria-atomic="true"
              className="relative z-10"
            >
              <div
                className="mb-6 flex justify-center gap-1"
                role="img"
                aria-label={`${starCount} out of 5 stars`}
              >
                {Array.from({ length: starCount }).map((_, i) => (
                  <Star
                    key={i}
                    aria-hidden="true"
                    className="h-5 w-5 fill-brand-400 text-brand-400"
                  />
                ))}
              </div>

              <blockquote className="mx-auto max-w-2xl font-display text-lg leading-relaxed text-white sm:text-xl md:text-2xl">
                &ldquo;{testimonial.quote}&rdquo;
              </blockquote>

              <div className="mt-6">
                <p className="font-semibold text-white">{testimonial.clientName}</p>
                {testimonial.carModel && (
                  <p className="text-sm text-charcoal-400">{testimonial.carModel}</p>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {testimonials.length > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal-700 text-charcoal-300 transition-colors hover:border-brand-400 hover:text-brand-400 focus-visible:border-brand-400 focus-visible:text-brand-400"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  aria-current={i === current ? "true" : undefined}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === current
                      ? "w-8 bg-brand-400"
                      : "w-2 bg-charcoal-600 hover:bg-charcoal-500"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal-700 text-charcoal-300 transition-colors hover:border-brand-400 hover:text-brand-400 focus-visible:border-brand-400 focus-visible:text-brand-400"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
