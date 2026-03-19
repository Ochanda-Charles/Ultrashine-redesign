"use client";

import { Zap } from "lucide-react";
import type { EffectParams } from "@/lib/canvas-effects";

interface SimpleControlsProps {
  params: EffectParams;
  onParamsChange: (params: EffectParams) => void;
}

export function SimpleControls({ }: SimpleControlsProps) {
  return (
    <div className="rounded-lg bg-purple-500/8 px-3 py-2.5 ring-1 ring-purple-500/10">
      <div className="mb-1.5 flex items-center gap-1.5">
        <Zap className="h-3 w-3 text-purple-400" />
        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">AI Powered</span>
      </div>
      <p className="text-[11px] leading-relaxed text-purple-300/70">
        AI will analyze your vehicle and generate a photorealistic preview automatically.
      </p>
    </div>
  );
}
