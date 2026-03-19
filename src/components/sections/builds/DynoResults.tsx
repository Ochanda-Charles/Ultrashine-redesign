"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import {
  fadeInUp,
  staggerContainer,
  staggerItem,
  smoothTransition,
  viewportOnce,
} from "@/lib/animations";

interface DynoStat {
  value: number;
  unit: string;
  label: string;
  stockValue: number;
  suffix?: string;
  color: string;
}

interface DynoResultsProps {
  dynoStats?: Array<{
    label: string;
    value: number;
    unit: string;
    stockValue: number;
  }>;
}

const colorCycle = [
  "from-brand-400 to-brand-600",
  "from-racing-red to-racing-red-dark",
  "from-emerald-accent to-emerald-dark",
  "from-brand-400 to-racing-red",
];

const defaultDynoStats: DynoStat[] = [
  { value: 550, unit: "BHP", label: "Peak Horsepower", stockValue: 211, color: "from-brand-400 to-brand-600" },
  { value: 750, unit: "NM", label: "Peak Torque", stockValue: 350, color: "from-racing-red to-racing-red-dark" },
  { value: 4.0, unit: "s", label: "0–100 km/h", stockValue: 7.5, color: "from-emerald-accent to-emerald-dark" },
  { value: 7.9, unit: "s", label: "100–200 km/h", stockValue: 22.0, color: "from-brand-400 to-racing-red" },
];

function getGainLabel(stat: DynoStat): string {
  if (stat.unit === "s") {
    const improvement = Math.round(
      ((stat.stockValue - stat.value) / stat.stockValue) * 100
    );
    return `${improvement}% faster`;
  }
  const gain = Math.round(
    ((stat.value - stat.stockValue) / stat.stockValue) * 100
  );
  return `+${gain}% vs stock`;
}

function ProgressBar({
  percentage,
  colorClass,
  delay,
}: {
  percentage: number;
  colorClass: string;
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <div ref={ref} className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-charcoal-700">
      <motion.div
        initial={{ width: 0 }}
        animate={isInView ? { width: `${percentage}%` } : { width: 0 }}
        transition={{ duration: 1.2, delay, ease: [0.22, 1, 0.36, 1] }}
        className={`h-full rounded-full bg-gradient-to-r ${colorClass}`}
      />
    </div>
  );
}

export function DynoResults({ dynoStats: cmsDynoStats }: DynoResultsProps) {
  const dynoStats: DynoStat[] = cmsDynoStats && cmsDynoStats.length > 0
    ? cmsDynoStats.map((s, i) => ({ ...s, color: colorCycle[i % colorCycle.length] }))
    : defaultDynoStats;
  return (
    <section className="py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          transition={smoothTransition}
          className="mb-10 text-center sm:mb-16"
        >
          <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-brand-400 sm:text-sm">
            Dyno Results
          </span>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl lg:text-5xl">
            The <span className="text-brand-400">Numbers</span> Speak
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-charcoal-300 sm:mt-4 sm:text-base">
            Verified on a Dynapack 4WD dynamometer. These aren&apos;t estimates
            — they&apos;re measured, repeatable results.
          </p>
        </motion.div>

        {/* Stat cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4"
        >
          {dynoStats.map((stat, i) => (
            <motion.div
              key={stat.label}
              variants={staggerItem}
              transition={smoothTransition}
              className="group relative overflow-hidden rounded-xl border border-charcoal-700 bg-charcoal-800 p-4 transition-colors duration-300 hover:border-brand-500/30 sm:rounded-2xl sm:p-6"
            >
              {/* Glow effect on hover */}
              <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-brand-400/5 blur-2xl transition-opacity duration-300 group-hover:opacity-100 opacity-0" />

              {/* Value */}
              <div className="relative">
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-xl font-bold text-white sm:text-2xl md:text-4xl lg:text-5xl">
                    {stat.unit === "s" ? (
                      stat.value
                    ) : (
                      <AnimatedCounter target={stat.value} duration={2.5} />
                    )}
                  </span>
                  <span className="text-sm font-semibold text-brand-400 sm:text-lg">
                    {stat.unit}
                  </span>
                </div>

                {/* Label */}
                <p className="mt-2 text-sm font-medium text-charcoal-200">
                  {stat.label}
                </p>

                {/* vs stock badge */}
                <span className="mt-3 inline-block rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-400">
                  {getGainLabel(stat)}
                </span>

                {/* Progress bar */}
                <ProgressBar
                  percentage={
                    stat.unit === "s"
                      ? Math.round(
                          ((stat.stockValue - stat.value) / stat.stockValue) *
                            100
                        )
                      : Math.min(
                          Math.round((stat.value / (stat.stockValue * 3)) * 100),
                          100
                        )
                  }
                  colorClass={stat.color}
                  delay={i * 0.15}
                />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
