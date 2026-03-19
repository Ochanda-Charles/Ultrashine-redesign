"use client";

import { WRAP_BRANDS, WRAP_FINISHES, getColorsForBrandAndFinish } from "@/lib/wrap-catalog";
import type { EffectParams } from "@/lib/canvas-effects";

interface WrapControlsProps {
  params: EffectParams;
  onParamsChange: (params: EffectParams) => void;
}

export function WrapControls({ params, onParamsChange }: WrapControlsProps) {
  const activeBrand = params.brand ?? "3m";
  const activeFinish = params.finish ?? "gloss";
  const colors = getColorsForBrandAndFinish(activeBrand, activeFinish);

  return (
    <div className="flex flex-col gap-3">
      {/* Brand selector */}
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-charcoal-500">
          Select Brand
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {WRAP_BRANDS.map((brand) => (
            <button
              key={brand.id}
              onClick={() =>
                onParamsChange({ ...params, brand: brand.id })
              }
              className={`rounded-lg px-2.5 py-2 text-[11px] font-bold transition-all ${
                activeBrand === brand.id
                  ? "bg-brand-400 text-white shadow shadow-brand-400/20"
                  : "bg-charcoal-800/50 text-charcoal-400 hover:bg-charcoal-700 hover:text-white"
              }`}
            >
              {brand.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Finish selector */}
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-charcoal-500">
          Select Finish
        </label>
        <div className="flex flex-wrap gap-1.5">
          {WRAP_FINISHES.map((finish) => (
            <button
              key={finish.id}
              onClick={() =>
                onParamsChange({ ...params, finish: finish.id as EffectParams["finish"] })
              }
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                activeFinish === finish.id
                  ? "bg-brand-400 text-white shadow shadow-brand-400/20"
                  : "bg-charcoal-800/50 text-charcoal-400 hover:bg-charcoal-700 hover:text-white"
              }`}
            >
              {finish.name}
            </button>
          ))}
        </div>
      </div>

      {/* Color grid */}
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-charcoal-500">
          Select Color{" "}
          <span className="text-charcoal-600">{colors.length} Options</span>
        </label>
        {colors.length > 0 ? (
          <>
            <div className="grid grid-cols-6 gap-1.5">
              {colors.map((c) => (
                <button
                  key={c.id}
                  onClick={() =>
                    onParamsChange({
                      ...params,
                      color: c.hex,
                      wrapColorName: c.name,
                    })
                  }
                  title={c.name}
                  className={`relative aspect-square rounded-lg border-2 transition-all duration-150 ${
                    params.color === c.hex && params.wrapColorName === c.name
                      ? "scale-110 border-white shadow-lg shadow-white/10"
                      : "border-transparent hover:scale-105 hover:border-charcoal-500"
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  {params.color === c.hex && params.wrapColorName === c.name && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-white shadow" />
                    </div>
                  )}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-charcoal-400">
              {params.wrapColorName ?? "Select a color"}
            </p>
          </>
        ) : (
          <p className="rounded-lg bg-charcoal-800/30 px-3 py-4 text-center text-[11px] text-charcoal-500">
            No colors available for this brand + finish combo
          </p>
        )}
      </div>
    </div>
  );
}
