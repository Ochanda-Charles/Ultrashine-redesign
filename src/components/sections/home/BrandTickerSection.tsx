"use client";

import Image from "next/image";
import { type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/*  Inline SVG brand logos — crisp at any size, zero network requests  */
/* ------------------------------------------------------------------ */

function AudiLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 60" fill="currentColor" className={className} aria-hidden="true">
      <title>Audi</title>
      {/* Four interlocking rings */}
      <g strokeWidth="3" stroke="currentColor" fill="none">
        <circle cx="45" cy="30" r="18" />
        <circle cx="75" cy="30" r="18" />
        <circle cx="105" cy="30" r="18" />
        <circle cx="135" cy="30" r="18" />
      </g>
    </svg>
  );
}

function PorscheLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 40" fill="currentColor" className={className} aria-hidden="true">
      <title>Porsche</title>
      <text x="90" y="29" textAnchor="middle" fontSize="22" fontFamily="Georgia, serif" fontWeight="700" letterSpacing="6">
        PORSCHE
      </text>
    </svg>
  );
}

function MercedesLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" fill="currentColor" className={className} aria-hidden="true">
      <title>Mercedes-Benz</title>
      <circle cx="30" cy="30" r="27" stroke="currentColor" strokeWidth="3" fill="none" />
      <circle cx="30" cy="30" r="4" fill="currentColor" />
      {/* Three-pointed star */}
      <line x1="30" y1="6" x2="30" y2="26" stroke="currentColor" strokeWidth="2.5" />
      <line x1="30" y1="30" x2="9" y2="47" stroke="currentColor" strokeWidth="2.5" />
      <line x1="30" y1="30" x2="51" y2="47" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  );
}

function BMWLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" fill="currentColor" className={className} aria-hidden="true">
      <title>BMW</title>
      <circle cx="30" cy="30" r="28" stroke="currentColor" strokeWidth="2.5" fill="none" />
      <circle cx="30" cy="30" r="23" stroke="currentColor" strokeWidth="1.5" fill="none" />
      {/* BMW quadrants */}
      <line x1="30" y1="7" x2="30" y2="53" stroke="currentColor" strokeWidth="1.5" />
      <line x1="7" y1="30" x2="53" y2="30" stroke="currentColor" strokeWidth="1.5" />
      {/* B M W text */}
      <text x="17" y="11" textAnchor="middle" fontSize="7" fontWeight="700" fontFamily="Arial, sans-serif">B</text>
      <text x="30" y="8" textAnchor="middle" fontSize="7" fontWeight="700" fontFamily="Arial, sans-serif">M</text>
      <text x="43" y="11" textAnchor="middle" fontSize="7" fontWeight="700" fontFamily="Arial, sans-serif">W</text>
    </svg>
  );
}

function RangeRoverLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 36" fill="currentColor" className={className} aria-hidden="true">
      <title>Range Rover</title>
      <text x="120" y="26" textAnchor="middle" fontSize="18" fontFamily="Georgia, serif" fontWeight="600" letterSpacing="8">
        RANGE ROVER
      </text>
    </svg>
  );
}

function VolvoLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" fill="currentColor" className={className} aria-hidden="true">
      <title>Volvo</title>
      <circle cx="30" cy="30" r="27" stroke="currentColor" strokeWidth="2.5" fill="none" />
      {/* Iron/Mars symbol arrow */}
      <line x1="42" y1="8" x2="50" y2="2" stroke="currentColor" strokeWidth="2.5" />
      <line x1="50" y1="2" x2="44" y2="2" stroke="currentColor" strokeWidth="2.5" />
      <line x1="50" y1="2" x2="50" y2="8" stroke="currentColor" strokeWidth="2.5" />
      {/* Diagonal line across circle */}
      <line x1="10" y1="38" x2="50" y2="14" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function ToyotaLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 60" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <title>Toyota</title>
      {/* Outer oval */}
      <ellipse cx="40" cy="30" rx="36" ry="26" strokeWidth="2.5" />
      {/* Inner horizontal oval */}
      <ellipse cx="40" cy="30" rx="22" ry="14" strokeWidth="2.5" />
      {/* Inner vertical oval */}
      <ellipse cx="40" cy="30" rx="10" ry="24" strokeWidth="2.5" />
    </svg>
  );
}

function SubaruLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 70 60" fill="currentColor" className={className} aria-hidden="true">
      <title>Subaru</title>
      <ellipse cx="35" cy="30" rx="33" ry="27" stroke="currentColor" strokeWidth="2.5" fill="none" />
      {/* Pleiades star cluster (6 stars) */}
      {/* Large star */}
      <circle cx="22" cy="28" r="4" fill="currentColor" />
      {/* Five smaller stars */}
      <circle cx="38" cy="18" r="2.5" fill="currentColor" />
      <circle cx="46" cy="22" r="2.5" fill="currentColor" />
      <circle cx="44" cy="32" r="2.5" fill="currentColor" />
      <circle cx="38" cy="38" r="2.5" fill="currentColor" />
      <circle cx="48" cy="38" r="2.5" fill="currentColor" />
    </svg>
  );
}

function VolkswagenLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" fill="currentColor" className={className} aria-hidden="true">
      <title>Volkswagen</title>
      <circle cx="30" cy="30" r="27" stroke="currentColor" strokeWidth="2.5" fill="none" />
      {/* V and W monogram */}
      <path
        d="M18 16 L30 40 L42 16"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
        strokeLinejoin="round"
      />
      <path
        d="M22 16 L30 34 L38 16"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Logo lookup — maps brand names to inline SVG components            */
/* ------------------------------------------------------------------ */

interface LogoEntry {
  logo: (props: { className?: string }) => ReactNode;
  width: string; // Tailwind width class
}

const LOGO_MAP: Record<string, LogoEntry> = {
  audi: { logo: AudiLogo, width: "w-28" },
  porsche: { logo: PorscheLogo, width: "w-32" },
  "mercedes-benz": { logo: MercedesLogo, width: "w-10" },
  mercedes: { logo: MercedesLogo, width: "w-10" },
  bmw: { logo: BMWLogo, width: "w-10" },
  "range rover": { logo: RangeRoverLogo, width: "w-36" },
  volvo: { logo: VolvoLogo, width: "w-10" },
  toyota: { logo: ToyotaLogo, width: "w-14" },
  subaru: { logo: SubaruLogo, width: "w-12" },
  volkswagen: { logo: VolkswagenLogo, width: "w-10" },
  vw: { logo: VolkswagenLogo, width: "w-10" },
};

const DEFAULT_BRAND_NAMES = [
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

/* ------------------------------------------------------------------ */
/*  CMS brand type                                                     */
/* ------------------------------------------------------------------ */

export interface BrandItem {
  name: string;
  logoUrl?: string;
}

interface Props {
  brands?: BrandItem[];
}

export function BrandTickerSection({ brands }: Props) {
  // Use CMS brand names if available, otherwise use defaults
  const brandNames =
    brands && brands.length > 0
      ? brands.map((b) => ({ name: b.name, logoUrl: b.logoUrl }))
      : DEFAULT_BRAND_NAMES.map((name) => ({ name, logoUrl: undefined }));

  // Duplicate for seamless infinite scroll
  const doubled = [...brandNames, ...brandNames];

  return (
    <section className="border-y border-charcoal-800 bg-charcoal-900/80">
      <div className="mx-auto max-w-7xl px-6">
        <div className="overflow-hidden py-6">
          <div
            className="flex animate-marquee items-center gap-16 whitespace-nowrap"
            style={{ animationDuration: "35s" }}
          >
            {doubled.map((item, i) => {
              const entry = LOGO_MAP[item.name.toLowerCase()];

              return (
                <span
                  key={`${item.name}-${i}`}
                  className="inline-flex shrink-0 items-center"
                >
                  {item.logoUrl ? (
                    <Image
                      src={item.logoUrl}
                      alt={item.name}
                      width={80}
                      height={40}
                      className="h-8 w-auto object-contain transition-all"
                    />
                  ) : entry ? (
                    <entry.logo
                      className={`${entry.width} h-auto text-charcoal-500 transition-colors duration-300 hover:text-charcoal-200`}
                    />
                  ) : (
                    <span className="text-lg font-semibold uppercase tracking-wider text-charcoal-400 transition-colors hover:text-charcoal-200">
                      {item.name}
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
