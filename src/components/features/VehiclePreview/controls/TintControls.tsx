"use client";

import type { EffectParams } from "@/lib/canvas-effects";

interface TintControlsProps {
  params: EffectParams;
  onParamsChange: (params: EffectParams) => void;
}

const SIDE_TINT_OPTIONS = [
  { label: "5%", value: 5, description: "Limo" },
  { label: "20%", value: 20, description: "Dark" },
  { label: "35%", value: 35, description: "Medium" },
  { label: "50%", value: 50, description: "Light" },
];

const WINDSHIELD_TINT_OPTIONS = [
  { label: "35%", value: 35, description: "Medium" },
  { label: "50%", value: 50, description: "Light" },
];

export function TintControls({ params, onParamsChange }: TintControlsProps) {
  const activeTint = params.tintPercentage ?? 35;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-charcoal-800/40 p-3 ring-1 ring-charcoal-800/50">
        <h4 className="mb-2.5 text-center text-[10px] font-bold uppercase tracking-widest text-charcoal-500">
          Select Tint Darkness
        </h4>

        {/* Side Windows */}
        <div className="mb-3">
          <p className="mb-2 text-center text-[11px] font-semibold text-brand-400">
            Side Windows
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {SIDE_TINT_OPTIONS.map((opt) => (
              <button
                key={`side-${opt.value}`}
                onClick={() =>
                  onParamsChange({
                    ...params,
                    tintPercentage: opt.value,
                    tintArea: "side",
                  })
                }
                className={`rounded-lg py-2 text-center transition-all ${
                  activeTint === opt.value
                    ? "bg-brand-400 text-white shadow shadow-brand-400/20"
                    : "bg-charcoal-700/50 text-charcoal-400 hover:bg-charcoal-700 hover:text-white"
                }`}
              >
                <span className="block text-[12px] font-bold">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Windshield */}
        <div>
          <p className="mb-2 text-center text-[11px] font-semibold text-brand-400">
            Windshield
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {WINDSHIELD_TINT_OPTIONS.map((opt) => (
              <button
                key={`wind-${opt.value}`}
                onClick={() =>
                  onParamsChange({
                    ...params,
                    tintPercentage: opt.value,
                    tintArea: "windshield",
                  })
                }
                className={`rounded-lg py-2 text-center transition-all ${
                  activeTint === opt.value && params.tintArea === "windshield"
                    ? "bg-brand-400 text-white shadow shadow-brand-400/20"
                    : "bg-charcoal-700/50 text-charcoal-400 hover:bg-charcoal-700 hover:text-white"
                }`}
              >
                <span className="block text-[12px] font-bold">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
