"use client";

import { useRef, useEffect, useCallback } from "react";
import { processImage, type EffectType, type EffectParams } from "@/lib/canvas-effects";

interface CanvasPreviewProps {
  originalImageData: ImageData;
  width: number;
  height: number;
  activeService: EffectType;
  params: EffectParams;
  onProcessedCanvas: (canvas: HTMLCanvasElement) => void;
}

export function CanvasPreview({
  originalImageData,
  width,
  height,
  activeService,
  params,
  onProcessedCanvas,
}: CanvasPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  const applyEffect = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const processed = processImage(ctx, originalImageData, activeService, params);
    ctx.putImageData(processed, 0, 0);
    onProcessedCanvas(canvas);
  }, [originalImageData, activeService, params, onProcessedCanvas]);

  useEffect(() => {
    // Debounce to requestAnimationFrame for smooth slider interaction
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(applyEffect);
    return () => cancelAnimationFrame(rafRef.current);
  }, [applyEffect]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="hidden"
      aria-hidden="true"
    />
  );
}
