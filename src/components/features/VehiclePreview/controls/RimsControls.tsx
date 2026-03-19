"use client";

import { POWDER_COAT_COLORS } from "@/lib/powder-coat-colors";
import type { EffectParams } from "@/lib/canvas-effects";

interface RimsControlsProps {
  params: EffectParams;
  onParamsChange: (params: EffectParams) => void;
}

export function RimsControls({ params, onParamsChange }: RimsControlsProps) {
  const activeColor = params.color;
  const activeName = POWDER_COAT_COLORS.find((c) => c.hex === activeColor)?.name ?? "Select a color";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-charcoal-500">
          Choose Powder Coat Color
        </label>
        <p className="mb-1 text-center text-[12px] font-semibold text-brand-400">
          {activeName}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {POWDER_COAT_COLORS.map((c) => {
          const isActive = activeColor === c.hex;
          return (
            <button
              key={c.id}
              onClick={() => onParamsChange({ ...params, color: c.hex })}
              title={c.name}
              className={`flex flex-col items-center gap-1 transition-all ${
                isActive ? "scale-110" : "hover:scale-105"
              }`}
            >
              <div
                className={`h-9 w-9 rounded-full border-2 transition-all ${
                  isActive
                    ? "border-brand-400 shadow-lg shadow-brand-400/20"
                    : "border-charcoal-700 hover:border-charcoal-500"
                }`}
                style={{ backgroundColor: c.hex }}
              />
              <span className={`text-[8px] font-medium leading-tight ${
                isActive ? "text-white" : "text-charcoal-500"
              }`}>
                {c.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
