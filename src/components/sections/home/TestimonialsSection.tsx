"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";
import { testimonials } from "@/data/site-data";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function TestimonialsSection() {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % testimonials.length);
  }, []);

  // Auto-advance every 6 seconds
  useEffect(() => {
    const interval = setInterval(next, 6000);
    return () => clearInterval(interval);
  }, [next]);

  const testimonial = testimonials[current];

  return (
    <section className="bg-charcoal-900 py-24 lg:py-32">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <SectionHeading
          label="Testimonials"
          title="What Our Clients Say"
        />

        <div className="relative mt-8 min-h-[260px]">
          {/* Large quotation mark */}
          <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 font-display text-[10rem] leading-none text-gold-400/10">
            &ldquo;
          </span>

          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10"
            >
              {/* Stars */}
              <div className="mb-6 flex justify-center gap-1">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-5 w-5 fill-gold-400 text-gold-400"
                  />
                ))}
              </div>

              <blockquote className="mx-auto max-w-2xl font-display text-xl leading-relaxed text-white sm:text-2xl">
                &ldquo;{testimonial.quote}&rdquo;
              </blockquote>

              <div className="mt-6">
                <p className="font-semibold text-white">{testimonial.author}</p>
                <p className="text-sm text-charcoal-400">{testimonial.vehicle}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dots indicator */}
        <div className="mt-8 flex justify-center gap-2">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Go to testimonial ${i + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === current
                  ? "w-8 bg-gold-400"
                  : "w-2 bg-charcoal-600 hover:bg-charcoal-500"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
