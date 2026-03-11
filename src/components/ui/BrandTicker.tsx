"use client";

interface BrandTickerProps {
  items: string[];
  speed?: number;
}

export function BrandTicker({ items, speed = 40 }: BrandTickerProps) {
  // Duplicate items for seamless infinite scroll
  const doubled = [...items, ...items];

  return (
    <div className="overflow-hidden py-6">
      <div
        className="flex animate-marquee gap-16 whitespace-nowrap"
        style={{ animationDuration: `${speed}s` }}
      >
        {doubled.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="text-lg font-semibold uppercase tracking-wider text-charcoal-400 transition-colors hover:text-charcoal-200"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
