"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { siteMetadata } from "@/data/site-data";

const charEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

const charVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.3 + i * 0.04, duration: 0.5, ease: charEase },
  }),
};

function StaggeredHeading() {
  const words = [
    { text: "Transform ", gold: false },
    { text: "Your ", gold: false },
    { text: "Ride", gold: true },
  ];

  let charIndex = 0;

  return (
    <h1 className="font-display text-5xl font-bold leading-tight text-white sm:text-6xl md:text-7xl lg:text-8xl">
      {words.map((word, wi) => (
        <span key={wi} className={word.gold ? "text-gold-400" : ""}>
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

export function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-charcoal-900">
      {/* Noise / grain overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-10 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* Background watermark */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
        <span className="whitespace-nowrap font-display text-[12rem] font-bold uppercase leading-none text-white opacity-[0.03] sm:text-[16rem] lg:text-[22rem]">
          ULTRA SHINE
        </span>
      </div>

      {/* Left: copy — stays within max-w container */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 py-32 lg:py-0">
        <div className="flex flex-col gap-6 lg:max-w-[50%]">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="text-sm font-semibold uppercase tracking-widest text-gold-400"
          >
            {siteMetadata.tagline}
          </motion.p>

          <StaggeredHeading />

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.7, ease: charEase }}
            className="max-w-lg text-lg text-charcoal-300"
          >
            {siteMetadata.description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.7, ease: charEase }}
            className="flex flex-wrap gap-4 pt-2"
          >
            <Link href="/contact" className={buttonStyles({ variant: "primary", size: "lg" })}>
              Book Your Service
            </Link>
            <Link href="/gallery" className={buttonStyles({ variant: "outline", size: "lg" })}>
              View Our Work
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Right: hero image — breaks out to viewport edge */}
      <motion.div
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6, duration: 1, ease: charEase }}
        className="absolute right-0 bottom-0 z-20 hidden h-full w-[55%] items-center lg:flex"
      >
        <div className="relative w-full">
          <Image
            src="/ultrashine_transparent.png"
            alt="Premium detailed vehicle"
            width={1200}
            height={750}
            priority
            className="relative z-10 h-auto w-full object-contain object-right-bottom"
          />
          {/* Reflection */}
          <div
            className="pointer-events-none absolute bottom-0 left-0 z-0 w-full overflow-hidden"
            style={{
              transform: "scaleY(-1)",
              height: "30%",
              maskImage: "linear-gradient(to top, rgba(0,0,0,0.12) 0%, transparent 60%)",
              WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.12) 0%, transparent 60%)",
            }}
          >
            <Image
              src="/ultrashine_transparent.png"
              alt=""
              width={1200}
              height={750}
              className="w-full object-contain object-right-bottom"
              aria-hidden="true"
            />
          </div>
        </div>
      </motion.div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 z-10 h-32 w-full bg-gradient-to-t from-charcoal-900 to-transparent" />
    </section>
  );
}
