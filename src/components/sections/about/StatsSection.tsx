"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { useInView } from "framer-motion";
import { Car, Calendar, ThumbsUp, Headphones } from "lucide-react";

const icons = [Car, Calendar, ThumbsUp, Headphones];

interface StatEntry {
  label: string
  value: string
}

interface Props {
  stats: StatEntry[]
}

function AnimatedCounter({
  target,
  suffix,
  inView,
}: {
  target: number;
  suffix: string;
  inView: boolean;
}) {
  const [count, setCount] = useState(0);

  const animate = useCallback(() => {
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.round(increment * step), target);
      setCount(current);
      if (step >= steps) {
        clearInterval(timer);
        setCount(target);
      }
    }, duration / steps);

    return timer;
  }, [target]);

  useEffect(() => {
    if (!inView) return;
    const timer = animate();
    return () => clearInterval(timer);
  }, [inView, animate]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

function parseStat(value: string): { target: number; suffix: string } {
  if (value === "24/7") return { target: 24, suffix: "/7" };
  const match = value.match(/^([\d,]+)(.*)$/);
  if (!match) return { target: 0, suffix: "" };
  return {
    target: parseInt(match[1].replace(/,/g, ""), 10),
    suffix: match[2],
  };
}

export function StatsSection({ stats }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      {/* Decorative gradient */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-80 w-80 rounded-full bg-brand-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-brand-500/5 blur-3xl" />

      <div ref={ref} className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-6 sm:gap-8 md:grid-cols-4">
          {stats.map((stat, i) => {
            const Icon = icons[i % icons.length];
            const { target, suffix } = parseStat(stat.value);

            return (
              <div
                key={stat.label}
                className="flex flex-col items-center text-center"
              >
                <div className="mb-4 inline-flex rounded-full bg-brand-500/10 p-4">
                  <Icon className="h-6 w-6 text-brand-400" strokeWidth={1.5} />
                </div>
                <span className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl">
                  <AnimatedCounter target={target} suffix={suffix} inView={inView} />
                </span>
                <span className="mt-2 text-sm font-medium text-charcoal-400">
                  {stat.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
