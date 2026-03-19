"use client";

import type { EffectParams } from "@/lib/canvas-effects";

interface PaintControlsProps {
  params: EffectParams;
  onParamsChange: (params: EffectParams) => void;
}

const PAINT_COLORS = [
  { name: "Racing Red", hex: "#E74C3C" },
  { name: "Midnight Blue", hex: "#1A237E" },
  { name: "Pearl White", hex: "#F5F5F0" },
  { name: "British Racing Green", hex: "#004225" },
  { name: "Nardo Grey", hex: "#8C8C8C" },
  { name: "Sunset Orange", hex: "#FF6B35" },
  { name: "Deep Purple", hex: "#4A148C" },
  { name: "Frozen Black", hex: "#1A1A1A" },
  { name: "Miami Blue", hex: "#00BCD4" },
  { name: "Solar Yellow", hex: "#FFD600" },
  { name: "Silver Metallic", hex: "#C0C0C0" },
  { name: "Burgundy", hex: "#800020" },
  { name: "Dark Slate", hex: "#2F4F4F" },
  { name: "Goldenrod", hex: "#DAA520" },
  { name: "Hot Pink", hex: "#FF1493" },
  { name: "Forest Green", hex: "#228B22" },
  { name: "Royal Blue", hex: "#4169E1" },
  { name: "Copper Metallic", hex: "#D2691E" },
  { name: "Olive", hex: "#808000" },
  { name: "Orange Red", hex: "#FF4500" },
];

export function PaintControls({ params, onParamsChange }: PaintControlsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-charcoal-500">
          Choose Color{" "}
          <span className="text-charcoal-600">{PAINT_COLORS.length} Options</span>
        </label>
        <div className="grid grid-cols-5 gap-1.5">
          {PAINT_COLORS.map((c) => (
            <button
              key={c.hex}
              onClick={() => onParamsChange({ ...params, color: c.hex })}
              title={c.name}
              className={`relative aspect-square rounded-lg border-2 transition-all duration-150 ${
                params.color === c.hex
                  ? "scale-105 border-white shadow-lg shadow-white/10"
                  : "border-transparent hover:scale-105 hover:border-charcoal-500"
              }`}
              style={{ backgroundColor: c.hex }}
            >
              {params.color === c.hex && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-1.5 w-1.5 rounded-full bg-white shadow" />
                </div>
              )}
            </button>
          ))}
          <label className="relative flex aspect-square cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-charcoal-600 hover:border-charcoal-400">
            <span className="text-sm text-charcoal-500">+</span>
            <input
              type="color"
              value={params.color ?? "#E74C3C"}
              onChange={(e) => onParamsChange({ ...params, color: e.target.value })}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
        </div>
        <p className="text-[11px] text-charcoal-400">
          {PAINT_COLORS.find((c) => c.hex === params.color)?.name ?? "Custom Color"}
        </p>
      </div>
    </div>
  );
}
