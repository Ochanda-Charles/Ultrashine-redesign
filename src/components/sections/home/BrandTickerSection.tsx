"use client";

import { BrandTicker } from "@/components/ui/BrandTicker";

const brands = [
  "Audi",
  "Porsche",
  "Mercedes-Benz",
  "BMW",
  "Range Rover",
  "Volvo",
  "Toyota",
  "Subaru",
  "Volkswagen",
];

export function BrandTickerSection() {
  return (
    <section className="border-y border-charcoal-800 bg-charcoal-900/80">
      <div className="mx-auto max-w-7xl px-6">
        <BrandTicker items={brands} speed={35} />
      </div>
    </section>
  );
}
