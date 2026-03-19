"use client";

import type { EffectParams } from "@/lib/canvas-effects";

interface BlackoutControlsProps {
  params: EffectParams;
  onParamsChange: (params: EffectParams) => void;
}

const BLACKOUT_ZONES = [
  { id: "front-grille", label: "Front Grille", description: "Chrome grille surround" },
  { id: "window-trim", label: "Window Trim", description: "Chrome window surrounds" },
  { id: "chrome-bumper", label: "Chrome on Bumper", description: "Bumper chrome accents" },
  { id: "trunk-chrome", label: "Trunk Chrome + Diffuser", description: "Rear chrome trim" },
  { id: "roof", label: "Roof Wrap", description: "Full roof panel" },
  { id: "side-mirrors", label: "Side Mirrors", description: "Wing mirror caps" },
];

export function BlackoutControls({ params, onParamsChange }: BlackoutControlsProps) {
  const activeZones = params.blackoutZones ?? [];

  const toggleZone = (zoneId: string) => {
    const updated = activeZones.includes(zoneId)
      ? activeZones.filter((z) => z !== zoneId)
      : [...activeZones, zoneId];
    onParamsChange({ ...params, blackoutZones: updated });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-charcoal-500">
          Blackout Options
        </label>
        <p className="text-[11px] text-charcoal-500">
          Select an area to apply vinyl blackout
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {BLACKOUT_ZONES.map((zone) => {
          const isActive = activeZones.includes(zone.id);
          return (
            <button
              key={zone.id}
              onClick={() => toggleZone(zone.id)}
              className={`flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-center transition-all ${
                isActive
                  ? "bg-brand-400/15 ring-1 ring-brand-400/40 text-white"
                  : "bg-charcoal-800/40 text-charcoal-400 hover:bg-charcoal-800/60 hover:text-charcoal-200 ring-1 ring-charcoal-800/50"
              }`}
            >
              <span className="text-[11px] font-semibold leading-tight">{zone.label}</span>
              <span className="text-[9px] text-charcoal-500">{zone.description}</span>
            </button>
          );
        })}
      </div>

      {activeZones.length > 0 && (
        <p className="text-[11px] text-brand-400">
          {activeZones.length} zone{activeZones.length !== 1 ? "s" : ""} selected
        </p>
      )}
    </div>
  );
}
