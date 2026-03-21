"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { buttonStyles } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_TAGLINE = "East Africa's Premier Auto Detailing Studio";
const DEFAULT_HEADING = "Transform Your Ride";

const charEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

const charVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.3 + i * 0.04, duration: 0.5, ease: charEase },
  }),
};

function StaggeredHeading({ heading }: { heading?: string }) {
  const raw = heading || DEFAULT_HEADING;
  const parts = raw.split(" ");
  const words = parts.map((word, i) => ({
    text: i < parts.length - 1 ? word + " " : word,
    gold: i === parts.length - 1,
  }));

  let charIndex = 0;

  return (
    <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl md:text-6xl lg:text-[6.5625rem]">
      {words.map((word, wi) => (
        <span key={wi} className={`inline-flex ${word.gold ? "text-brand-400" : ""}`}>
          {word.text.split("").map((char) => {
            const idx = charIndex++;
            return (
              <motion.span
                key={idx}
                custom={idx}
                variants={charVariants}
                initial="hidden"
                animate="visible"
                className="inline-block"
                style={char === " " ? { width: "0.3em" } : undefined}
              >
                {char === " " ? "\u00A0" : char}
              </motion.span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

interface HeroProps {
  heading?: string;
  subheading?: string;
  description?: string;
  imageUrl?: string;
  ctaText?: string;
}

export function HeroSection({ heading, subheading, description, imageUrl, ctaText }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tagline = subheading || DEFAULT_TAGLINE;
  const desc = description || "";
  const heroImage = imageUrl || "/ultrashine_transparent.png";
  const buttonText = ctaText || "Book Your Service";

  useGSAP(
    () => {
      // Subtle parallax on the car image
      gsap.to(".home-hero-car", {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      className="relative flex min-h-[70vh] flex-col overflow-hidden bg-charcoal-900 sm:min-h-[80vh] md:h-screen"
    >
      {/* Noise / grain overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-30 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* Subtle ambient glow behind the car */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 55%, rgba(231,76,60,0.04) 0%, transparent 50%)",
        }}
      />

      {/* Content wrapper — stacked on mobile, side-by-side on desktop */}
      <div className="relative z-20 flex flex-1 flex-col items-center lg:flex-row lg:items-center lg:gap-4 lg:px-12 xl:px-20">
        {/* Text column */}
        <div className="flex shrink-0 flex-col items-center pt-28 text-center sm:pt-28 lg:w-1/2 lg:items-start lg:pt-0 lg:text-left">
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-400 sm:text-sm lg:text-base"
          >
            {tagline}
          </motion.p>

          <div className="mt-3 px-6 lg:px-0">
            <StaggeredHeading heading={heading} />
          </div>

          {desc && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.7, ease: charEase }}
              className="mt-4 max-w-lg px-6 text-base text-charcoal-300 sm:text-lg lg:px-0"
            >
              {desc}
            </motion.p>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.7, ease: charEase }}
            className="mt-4 flex flex-col items-center gap-3 sm:flex-row lg:items-start"
          >
            <Link
              href="/contact"
              className={`${buttonStyles({ variant: "outline", size: "lg" })} rounded-xl border-white/20 px-8 text-white hover:border-brand-400 hover:text-brand-400`}
            >
              {buttonText}
            </Link>
            <Link
              href="/gallery"
              className={`${buttonStyles({ variant: "primary", size: "lg" })} px-8`}
            >
              View Our Work
            </Link>
          </motion.div>
        </div>

        {/* Image column */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1, ease: charEase }}
          className="home-hero-car relative z-10 mx-auto mt-4 min-h-0 w-full max-w-5xl px-6 md:mt-0 md:flex-1 lg:w-[66%] lg:max-w-none xl:max-w-none"
        >
          <Image
            src={heroImage}
            alt="Premium detailed vehicle"
            width={1920}
            height={1080}
            priority
            className="h-full w-full object-contain object-bottom"
          />

          {/* Reflection beneath the car */}
          <div
            className="pointer-events-none absolute bottom-0 left-0 z-0 w-full overflow-hidden"
            style={{
              transform: "scaleY(-1)",
              height: "25%",
              maskImage:
                "linear-gradient(to top, rgba(0,0,0,0.1) 0%, transparent 60%)",
              WebkitMaskImage:
                "linear-gradient(to top, rgba(0,0,0,0.1) 0%, transparent 60%)",
            }}
          >
            <Image
              src={heroImage}
              alt=""
              width={1920}
              height={1080}
              className="w-full object-contain"
              aria-hidden="true"
            />
          </div>
        </motion.div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 z-20 h-24 w-full bg-gradient-to-t from-charcoal-900 to-transparent" />

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2"
        >
          <span className="text-xs uppercase tracking-widest text-charcoal-400">
            Scroll
          </span>
          <ChevronDown className="h-5 w-5 text-brand-400" />
        </motion.div>
      </motion.div>
    </section>
  );
}
