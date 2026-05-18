"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  MessageCircle,
  Camera,
  Download,
  Loader2,
  AlertCircle,
  Sparkles,
  Check,
  CircleDot,
  Zap,
  RotateCw,
  Cog,
} from "lucide-react";
import Link from "next/link";
import { ImageUploader } from "@/components/features/VehiclePreview/ImageUploader";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { buildWhatsAppURL, trackAction } from "@/lib/tracking";
import { requestAIPreview, imageToBase64 } from "@/lib/vehicle-preview";
import { cacheGet, cacheSet, hashContent } from "@/lib/idb-cache";
import { urlFor } from "@/sanity/lib/image";
import type { SanityWheelProduct } from "@/sanity/lib/types";
import type { EffectType } from "@/lib/canvas-effects";

// ─── Types ──────────────────────────────────────────────────────────────────

interface LoadedImage {
  originalUrl: string;
  imageData: ImageData;
  width: number;
  height: number;
}

type ProcessingStatus = "idle" | "processing" | "done" | "error";

// ─── Wheel Size Helpers ─────────────────────────────────────────────────────

const DEFAULT_WHEEL_SIZES = [19, 20, 21, 22];

const SIZE_STANCE_LABEL: Record<number, string> = {
  17: "Stock-like",
  18: "OEM-like",
  19: "Balanced",
  20: "Sporty",
  21: "Aggressive",
  22: "Maximum impact",
  23: "Show-stopping",
  24: "Statement",
};

function getStanceLabel(size: number): string {
  return SIZE_STANCE_LABEL[size] ?? (size >= 22 ? "Maximum impact" : "Custom");
}

function getSizesForWheel(wheel: SanityWheelProduct | null): number[] {
  const raw = wheel?.availableSizes;
  if (!raw || raw.length === 0) return DEFAULT_WHEEL_SIZES;
  return [...raw].sort((a, b) => a - b);
}

function pickDefaultSize(sizes: number[]): number {
  if (sizes.length === 0) return 20;
  if (sizes.includes(20)) return 20;
  return sizes[Math.floor(sizes.length / 2)];
}

function rimSwapCacheKey(wheelId: string, size: number): string {
  return `rim-swap:${wheelId}:${size}`;
}

// ─── Component ──────────────────────────────────────────────────────────────

interface Props {
  wheels: SanityWheelProduct[];
}

export function RimPreviewClient({ wheels }: Props) {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [selectedWheel, setSelectedWheel] = useState<SanityWheelProduct | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);

  const [aiResultUrl, setAiResultUrl] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<ProcessingStatus>("idle");
  const [aiError, setAiError] = useState<string | null>(null);

  const aiCacheRef = useRef<Map<string, string>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  // SHA-256 fingerprint of the uploaded car photo. Used to scope IDB cache
  // keys so different cars don't collide on the same (wheel, size) tuple.
  // Computed lazily on first need; reset on every fresh upload.
  const imageHashRef = useRef<string | null>(null);
  const imageHashPromiseRef = useRef<Promise<string> | null>(null);

  const ensureImageHash = useCallback(
    (img: LoadedImage): Promise<string> => {
      if (imageHashRef.current) return Promise.resolve(imageHashRef.current);
      if (imageHashPromiseRef.current) return imageHashPromiseRef.current;
      const promise = hashContent(img.originalUrl).then((h) => {
        imageHashRef.current = h;
        return h;
      });
      imageHashPromiseRef.current = promise;
      return promise;
    },
    [],
  );

  const idbKey = (imageHash: string, wheelId: string, size: number): string =>
    `${imageHash}:rim-swap:${wheelId}:${size}`;

  // Pre-fetched wheel reference images, keyed by wheel _id. Fetching the
  // 768px Sanity CDN image takes 200-500ms; warming this on wheel select means
  // handleGenerate doesn't pay that latency at click time.
  const wheelImageCacheRef = useRef<Map<string, Promise<string | undefined>>>(
    new Map(),
  );

  const fetchWheelImageBase64 = useCallback(
    (wheel: SanityWheelProduct): Promise<string | undefined> => {
      const cached = wheelImageCacheRef.current.get(wheel._id);
      if (cached) return cached;

      const promise = (async (): Promise<string | undefined> => {
        if (!wheel.image) return undefined;
        try {
          // 768px reference: enough for Gemini to copy spoke geometry without
          // wasting input tokens on detail that gets compressed anyway.
          const url = urlFor(wheel.image).width(768).height(768).url();
          const res = await fetch(url);
          const blob = await res.blob();
          return await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
          });
        } catch {
          return undefined;
        }
      })();

      wheelImageCacheRef.current.set(wheel._id, promise);
      return promise;
    },
    [],
  );

  // ── Handlers ────────────────────────────────────────────────────────────

  const handleImageLoaded = useCallback((data: LoadedImage) => {
    setImage(data);
    aiCacheRef.current.clear();
    imageHashRef.current = null;
    imageHashPromiseRef.current = null;
    setAiResultUrl(null);
    setAiStatus("idle");
  }, []);

  const handleReset = useCallback(() => {
    setImage(null);
    setSelectedWheel(null);
    setSelectedSize(null);
    setAiResultUrl(null);
    setAiStatus("idle");
    setAiError(null);
    aiCacheRef.current.clear();
    imageHashRef.current = null;
    imageHashPromiseRef.current = null;
  }, []);

  const handleDownload = useCallback(async () => {
    if (!aiResultUrl) return;
    try {
      const res = await fetch(aiResultUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ultrashine-vf-preview-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      window.open(aiResultUrl, "_blank");
    }
  }, [aiResultUrl]);

  // Try the persistent IDB cache after an in-memory miss. If a hit comes back
  // for the still-selected (wheel, size), hydrate L1 and show it.
  const probeIDBCache = useCallback(
    async (wheel: SanityWheelProduct, size: number): Promise<void> => {
      if (!image) return;
      try {
        const imageHash = await ensureImageHash(image);
        const hit = await cacheGet(idbKey(imageHash, wheel._id, size));
        if (!hit) return;
        // Race guard — the user may have changed selection while we awaited.
        setSelectedWheel((current) => {
          setSelectedSize((currentSize) => {
            if (current?._id === wheel._id && currentSize === size) {
              aiCacheRef.current.set(rimSwapCacheKey(wheel._id, size), hit);
              setAiResultUrl(hit);
              setAiStatus("done");
              setAiError(null);
            }
            return currentSize;
          });
          return current;
        });
      } catch {
        // Cache failures fall through to the normal generate flow.
      }
    },
    [image, ensureImageHash],
  );

  const handleWheelSelect = useCallback(
    (wheel: SanityWheelProduct) => {
      setSelectedWheel(wheel);
      const sizes = getSizesForWheel(wheel);
      const nextSize = pickDefaultSize(sizes);
      setSelectedSize(nextSize);
      // Warm the reference-image cache so the upcoming generate is instant.
      void fetchWheelImageBase64(wheel);
      const cached = aiCacheRef.current.get(
        rimSwapCacheKey(wheel._id, nextSize),
      );
      if (cached) {
        setAiResultUrl(cached);
        setAiStatus("done");
        setAiError(null);
      } else {
        setAiResultUrl(null);
        setAiStatus("idle");
        setAiError(null);
        // Async probe of the persistent cache — fires and forgets.
        void probeIDBCache(wheel, nextSize);
      }
    },
    [fetchWheelImageBase64, probeIDBCache],
  );

  const handleSizeSelect = useCallback(
    (size: number) => {
      if (!selectedWheel) return;
      setSelectedSize(size);
      const cached = aiCacheRef.current.get(
        rimSwapCacheKey(selectedWheel._id, size),
      );
      if (cached) {
        setAiResultUrl(cached);
        setAiStatus("done");
        setAiError(null);
      } else {
        setAiResultUrl(null);
        setAiStatus("idle");
        setAiError(null);
        void probeIDBCache(selectedWheel, size);
      }
    },
    [selectedWheel, probeIDBCache],
  );

  const handleGenerate = useCallback(
    (options?: { force?: boolean }) => {
      if (!image || !selectedWheel) return;
      const force = options?.force ?? false;
      const size =
        selectedSize ?? pickDefaultSize(getSizesForWheel(selectedWheel));
      const l1Key = rimSwapCacheKey(selectedWheel._id, size);

      // Skip cache on explicit re-roll so the user can get a different sample
      // from the same wheel/size.
      if (!force) {
        const cached = aiCacheRef.current.get(l1Key);
        if (cached) {
          setAiResultUrl(cached);
          setAiStatus("done");
          return;
        }
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setAiStatus("processing");
      setAiError(null);
      setAiResultUrl(null);

      const c = document.createElement("canvas");
      c.width = image.width;
      c.height = image.height;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.putImageData(image.imageData, 0, 0);

      const base64 = imageToBase64(c);

      const generate = async (): Promise<void> => {
        const imageHash = await ensureImageHash(image);
        const l2Key = idbKey(imageHash, selectedWheel._id, size);

        // L2 (IDB) check — skipped on force re-roll.
        if (!force) {
          const idbHit = await cacheGet(l2Key);
          if (idbHit && !controller.signal.aborted) {
            aiCacheRef.current.set(l1Key, idbHit);
            setAiResultUrl(idbHit);
            setAiStatus("done");
            return;
          }
        }

        // Resolved from the pre-fetched promise warmed by handleWheelSelect.
        const wheelImageBase64 = await fetchWheelImageBase64(selectedWheel);
        const response = await requestAIPreview({
          image: base64,
          service: "rim-swap" as EffectType,
          wheelModel: selectedWheel.model,
          wheelDescription: [
            selectedWheel.description,
            ...(selectedWheel.specs ?? []),
          ]
            .filter(Boolean)
            .join(". "),
          wheelImageBase64,
          wheelSize: size,
        });

        if (controller.signal.aborted) return;
        aiCacheRef.current.set(l1Key, response.url);
        // Fire-and-forget write to L2 — never block the UI on a cache write.
        void cacheSet(l2Key, response.url);
        setAiResultUrl(response.url);
        setAiStatus("done");
      };

      generate().catch((err) => {
        if (controller.signal.aborted) return;
        setAiError(
          err instanceof Error ? err.message : "AI processing failed",
        );
        setAiStatus("error");
      });
    },
    [image, selectedWheel, selectedSize, fetchWheelImageBase64, ensureImageHash],
  );

  // ── Derived values ────────────────────────────────────────────────────

  const activeLabel = selectedWheel
    ? `VF ${selectedWheel.model}${selectedSize ? ` ${selectedSize}"` : ""}`
    : "Velocity Forged";

  const whatsappHref = buildWhatsAppURL(
    WHATSAPP_NUMBER,
    selectedWheel
      ? `Hi Ultrashine Auto! I'm interested in the Velocity Forged ${selectedWheel.model}${selectedSize ? ` in ${selectedSize}"` : ""} wheels for my vehicle.`
      : `Hi Ultrashine Auto! I'd like to learn more about Velocity Forged wheels.`,
  );

  const canGenerate = !!selectedWheel && selectedSize !== null;

  const hasAnyCachedSize = (wheelId: string): boolean => {
    const prefix = `rim-swap:${wheelId}:`;
    for (const key of aiCacheRef.current.keys()) {
      if (key.startsWith(prefix)) return true;
    }
    return false;
  };

  const sizesForSelected = getSizesForWheel(selectedWheel);

  // ── Render ────────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 z-[70] flex h-dvh flex-col bg-[#080c14]">
      {/* ─── Top Bar ─── */}
      <header className="relative z-20 flex shrink-0 items-center justify-between border-b border-charcoal-800/40 px-4 py-2 sm:px-5">
        <div className="flex items-center gap-2.5">
          <Link
            href="/velocity-forged"
            className="flex items-center gap-1.5 rounded-lg p-1.5 text-charcoal-400 transition-colors hover:bg-charcoal-800 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex items-center gap-1.5">
            <span className="font-display text-sm font-bold text-white sm:text-base">
              Velocity Forged
            </span>
            <span className="font-display text-sm font-bold text-brand-400 sm:text-base">
              Preview
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {image && (
            <>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 rounded-lg border border-charcoal-700/60 bg-charcoal-800/50 px-2.5 py-1.5 text-xs font-medium text-charcoal-300 transition-all hover:border-charcoal-600 hover:bg-charcoal-700 hover:text-white"
              >
                <Camera className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Change Image</span>
              </button>
              {aiResultUrl && aiStatus === "done" && (
                <button
                  onClick={() => handleGenerate({ force: true })}
                  disabled={aiStatus !== "done"}
                  title="Generate a different sample"
                  className="flex items-center gap-1.5 rounded-lg border border-charcoal-700/60 bg-charcoal-800/50 px-2.5 py-1.5 text-xs font-medium text-charcoal-300 transition-all hover:border-purple-400/40 hover:bg-charcoal-700 hover:text-white disabled:opacity-50"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Try Again</span>
                </button>
              )}
              {aiResultUrl && (
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 rounded-lg border border-charcoal-700/60 bg-charcoal-800/50 px-2.5 py-1.5 text-xs font-medium text-charcoal-300 transition-all hover:border-brand-400/40 hover:bg-charcoal-700 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Save</span>
                </button>
              )}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-all hover:bg-emerald-500"
                onClick={() =>
                  trackAction("whatsapp_click", "rim-preview", activeLabel)
                }
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Enquire</span>
              </a>
            </>
          )}
          <span className="flex items-center gap-1 rounded-md bg-purple-500/15 px-2 py-1 text-[10px] font-bold text-purple-400">
            <Zap className="h-3 w-3" />
            AI
          </span>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {!image ? (
            /* ── Upload Screen ─── */
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-1 flex-col items-center justify-center px-4"
            >
              <div className="pointer-events-none absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-400/5 blur-3xl" />
              <ImageUploader onImageLoaded={handleImageLoaded} />
              <p className="mt-4 max-w-sm text-center text-xs text-charcoal-500">
                Upload a photo to preview your vehicle with Velocity Forged
                wheels — powered by AI.
              </p>
              <p className="mt-2 max-w-sm text-center text-[11px] text-charcoal-600">
                Looking for paint, wraps, tint or other previews?{" "}
                <Link href="/" className="text-brand-400 hover:underline">
                  Try our full vehicle preview
                </Link>
                .
              </p>
            </motion.div>
          ) : (
            /* ── Preview Screen ─── */
            <motion.div
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex min-h-0 flex-1 flex-col md:flex-row"
            >
              {/* ── Sidebar ─── */}
              <aside className="order-2 flex max-h-[28vh] shrink-0 flex-col border-t border-charcoal-800/40 bg-[#0b0f18] md:order-1 md:max-h-none md:w-[260px] md:border-r md:border-t-0 lg:w-[300px]">
                <div className="scrollbar-none flex-1 overflow-y-auto overflow-x-hidden p-2 md:p-2.5">
                  <div className="flex flex-col gap-2">
                    {/* Header card */}
                    <div className="flex items-center gap-3 rounded-xl bg-charcoal-800/50 px-3 py-2 md:px-3.5 md:py-2.5">
                      <div className="rounded-lg bg-brand-400/15 p-1.5 text-brand-400 md:p-2">
                        <Cog className="h-4 w-4 md:h-5 md:w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-xs font-bold text-white md:text-[13px]">
                          Velocity Forged
                        </h3>
                        <p className="text-[10px] text-charcoal-500 md:text-[11px]">
                          Premium bespoke wheel swap
                        </p>
                      </div>
                      <span className="flex items-center gap-1 rounded bg-purple-500/15 px-1.5 py-0.5 text-[9px] font-bold text-purple-400 md:text-[10px]">
                        <Zap className="h-2.5 w-2.5" /> AI
                      </span>
                    </div>

                    {/* Wheel selector */}
                    <div className="flex flex-col gap-1.5">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-charcoal-600">
                        Select Wheel
                      </p>

                      {/* Mobile: horizontal scroll */}
                      <div className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5 md:hidden">
                        {wheels.map((wheel) => {
                          const isSelected = selectedWheel?._id === wheel._id;
                          const hasCached = hasAnyCachedSize(wheel._id);
                          return (
                            <button
                              key={wheel._id}
                              onClick={() => handleWheelSelect(wheel)}
                              className={`group relative flex w-[4.5rem] shrink-0 flex-col items-center gap-1 rounded-lg p-1 transition-all duration-200 sm:w-24 ${
                                isSelected
                                  ? "bg-charcoal-800/80 ring-1 ring-brand-400/40"
                                  : "bg-charcoal-800/30 hover:bg-charcoal-800/60"
                              }`}
                            >
                              {wheel.image ? (
                                <div className="relative aspect-square w-full overflow-hidden rounded-md bg-charcoal-700/50">
                                  <img
                                    src={urlFor(wheel.image)
                                      .width(200)
                                      .height(200)
                                      .url()}
                                    alt={wheel.model}
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                  />
                                  {hasCached && (
                                    <div className="absolute right-0.5 top-0.5 rounded-full bg-emerald-500 p-0.5">
                                      <Check className="h-2 w-2 text-white" />
                                    </div>
                                  )}
                                  {isSelected && (
                                    <div className="absolute inset-0 rounded-md ring-2 ring-inset ring-brand-400/40" />
                                  )}
                                </div>
                              ) : (
                                <div className="flex aspect-square w-full items-center justify-center rounded-md bg-charcoal-700/50">
                                  <CircleDot className="h-5 w-5 text-charcoal-600" />
                                </div>
                              )}
                              <span
                                className={`w-full truncate text-center text-[9px] font-semibold leading-tight ${isSelected ? "text-white" : "text-charcoal-400"}`}
                              >
                                {wheel.model}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Desktop: vertical list */}
                      <div className="hidden flex-col gap-2 md:flex">
                        {wheels.map((wheel) => {
                          const isSelected = selectedWheel?._id === wheel._id;
                          const hasCached = hasAnyCachedSize(wheel._id);
                          return (
                            <button
                              key={wheel._id}
                              onClick={() => handleWheelSelect(wheel)}
                              className={`group flex w-full items-center gap-3 rounded-xl p-2 text-left transition-all duration-200 ${
                                isSelected
                                  ? "bg-charcoal-800/80 ring-1 ring-brand-400/30"
                                  : "bg-charcoal-800/30 hover:bg-charcoal-800/60"
                              }`}
                            >
                              {wheel.image ? (
                                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-charcoal-700/50 lg:h-20 lg:w-20">
                                  <img
                                    src={urlFor(wheel.image)
                                      .width(200)
                                      .height(200)
                                      .url()}
                                    alt={wheel.model}
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                  />
                                  {hasCached && (
                                    <div className="absolute right-1 top-1 rounded-full bg-emerald-500 p-0.5">
                                      <Check className="h-2.5 w-2.5 text-white" />
                                    </div>
                                  )}
                                  {isSelected && (
                                    <div className="absolute inset-0 rounded-lg ring-2 ring-inset ring-brand-400/40" />
                                  )}
                                </div>
                              ) : (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-charcoal-700/50 lg:h-20 lg:w-20">
                                  <CircleDot className="h-6 w-6 text-charcoal-600" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <span
                                  className={`text-[13px] font-semibold ${isSelected ? "text-white" : "text-charcoal-300"}`}
                                >
                                  {wheel.model}
                                </span>
                                {wheel.description && (
                                  <p className="mt-0.5 text-[10px] leading-snug text-charcoal-500">
                                    {wheel.description}
                                  </p>
                                )}
                                {wheel.specs && wheel.specs.length > 0 && (
                                  <div className="mt-1 flex flex-wrap gap-1">
                                    {wheel.specs.slice(0, 2).map((spec, i) => (
                                      <span
                                        key={i}
                                        className="rounded bg-charcoal-700/50 px-1.5 py-0.5 text-[9px] text-charcoal-500"
                                      >
                                        {spec}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* ── Size selector ── */}
                      {selectedWheel && sizesForSelected.length > 0 && (
                        <div className="mt-2 flex flex-col gap-1.5 rounded-xl border border-charcoal-800/60 bg-charcoal-900/40 p-2.5">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] font-semibold uppercase tracking-widest text-charcoal-600">
                              Wheel Size
                            </p>
                            {selectedSize !== null && (
                              <span className="rounded bg-brand-400/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-brand-400">
                                {selectedSize}&quot;
                              </span>
                            )}
                          </div>

                          <div
                            className="grid gap-1.5"
                            style={{
                              gridTemplateColumns: `repeat(${Math.min(
                                sizesForSelected.length,
                                5,
                              )}, minmax(0, 1fr))`,
                            }}
                          >
                            {sizesForSelected.map((size) => {
                              const isActive = selectedSize === size;
                              const isCached = aiCacheRef.current.has(
                                rimSwapCacheKey(selectedWheel._id, size),
                              );
                              return (
                                <button
                                  key={size}
                                  onClick={() => handleSizeSelect(size)}
                                  title={`${size}-inch — ${getStanceLabel(size)}`}
                                  className={`relative flex flex-col items-center justify-center rounded-lg py-1.5 text-center transition-all duration-200 ${
                                    isActive
                                      ? "bg-charcoal-800/90 ring-1 ring-brand-400/40"
                                      : "bg-charcoal-800/30 hover:bg-charcoal-800/60"
                                  }`}
                                >
                                  <span
                                    className={`text-[13px] font-bold leading-none md:text-[14px] ${
                                      isActive
                                        ? "text-white"
                                        : "text-charcoal-300"
                                    }`}
                                  >
                                    {size}
                                    <span
                                      className={`ml-0.5 text-[9px] font-semibold ${
                                        isActive
                                          ? "text-brand-400"
                                          : "text-charcoal-600"
                                      }`}
                                    >
                                      &quot;
                                    </span>
                                  </span>
                                  {isCached && (
                                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {selectedSize !== null && (
                            <p className="text-center text-[10px] font-medium text-brand-400">
                              {getStanceLabel(selectedSize)} fitment
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Desktop: generate button */}
                    {canGenerate && (
                      <button
                        onClick={() => handleGenerate()}
                        disabled={aiStatus === "processing"}
                        className="mt-2 hidden w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-purple-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:from-brand-400 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50 md:flex"
                      >
                        {aiStatus === "processing" ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-4 w-4" />
                            Generate Preview
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </aside>

              {/* ── Image Panel ─── */}
              <div className="order-1 flex min-h-0 flex-1 flex-col md:order-2">
                <div className="relative min-h-0 flex-1 p-1.5 sm:p-2 md:p-5">
                  <div className="pointer-events-none absolute left-1/2 top-1/2 h-[50%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-400/[0.02] blur-3xl" />

                  <div className="relative h-full w-full overflow-hidden rounded-xl bg-charcoal-900/40 ring-1 ring-charcoal-800/50">
                    {!selectedWheel && aiStatus === "idle" && !aiResultUrl ? (
                      <>
                        <img
                          src={image.originalUrl}
                          alt="Vehicle"
                          className="absolute inset-0 h-full w-full object-contain"
                        />
                        <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center">
                          <span className="rounded-lg bg-[#080c14]/80 px-3 py-1.5 text-[11px] font-medium text-charcoal-400 backdrop-blur-sm">
                            Pick a Velocity Forged wheel to preview
                          </span>
                        </div>
                      </>
                    ) : (
                      <RimAIImageDisplay
                        originalUrl={image.originalUrl}
                        aiResultUrl={aiResultUrl}
                        status={aiStatus}
                        error={aiError}
                        onRetry={() => handleGenerate()}
                      />
                    )}
                  </div>
                </div>

                {/* Bottom thumbnails */}
                {(selectedWheel || aiResultUrl) && (
                  <div className="flex shrink-0 items-center justify-center gap-2.5 border-t border-charcoal-800/30 px-3 py-2">
                    {aiResultUrl && (
                      <div className="relative overflow-hidden rounded-lg ring-2 ring-brand-400/50">
                        <img
                          src={aiResultUrl}
                          alt="Preview"
                          className="h-11 w-[72px] object-cover sm:h-12 sm:w-20"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-charcoal-900/80 py-px text-center text-[8px] font-bold uppercase tracking-wider text-brand-400 backdrop-blur-sm">
                          {activeLabel}
                        </span>
                      </div>
                    )}
                    <div className="relative overflow-hidden rounded-lg ring-2 ring-charcoal-700/60">
                      <img
                        src={image.originalUrl}
                        alt="Original"
                        className="h-11 w-[72px] object-cover sm:h-12 sm:w-20"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-charcoal-900/80 py-px text-center text-[8px] font-bold uppercase tracking-wider text-charcoal-500 backdrop-blur-sm">
                        Original
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile: fixed bottom bar */}
      {image && canGenerate && (
        <div className="shrink-0 border-t border-charcoal-800/40 bg-[#0b0f18] px-3 pb-[env(safe-area-inset-bottom,8px)] pt-2 md:hidden">
          <button
            onClick={() => handleGenerate()}
            disabled={aiStatus === "processing"}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-purple-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:from-brand-400 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {aiStatus === "processing" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Preview
              </>
            )}
          </button>
          {aiResultUrl && (
            <div className="mt-2 flex gap-2">
              <button
                onClick={() => handleGenerate({ force: true })}
                disabled={aiStatus !== "done"}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-charcoal-700/60 bg-charcoal-800/50 px-3 py-2 text-[11px] font-semibold text-charcoal-300 transition-all hover:bg-charcoal-700 hover:text-white disabled:opacity-50"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Try Again
              </button>
              <button
                onClick={handleDownload}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-charcoal-700/60 bg-charcoal-800/50 px-3 py-2 text-[11px] font-semibold text-charcoal-300 transition-all hover:bg-charcoal-700 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Save
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-semibold text-white transition-all hover:bg-emerald-500"
                onClick={() =>
                  trackAction("whatsapp_click", "rim-preview", activeLabel)
                }
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Enquire
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── AI Image Display ───────────────────────────────────────────────────────

interface RimAIImageDisplayProps {
  originalUrl: string;
  aiResultUrl: string | null;
  status: ProcessingStatus;
  error: string | null;
  onRetry: () => void;
}

function RimAIImageDisplay({
  originalUrl,
  aiResultUrl,
  status,
  error,
  onRetry,
}: RimAIImageDisplayProps) {
  const [view, setView] = useState<"after" | "before">("after");

  if (status === "processing") {
    return (
      <div className="relative h-full w-full">
        <img
          src={originalUrl}
          alt="Vehicle"
          className="absolute inset-0 h-full w-full object-contain opacity-25"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          <div className="relative">
            <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
            <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 animate-pulse text-purple-400" />
          </div>
          <p className="text-sm font-semibold text-white">
            AI is generating preview...
          </p>
          <p className="text-[11px] text-charcoal-500">~5-10 seconds</p>
          <div className="h-1 w-36 overflow-hidden rounded-full bg-charcoal-800">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-brand-400 to-purple-500"
              initial={{ width: "0%" }}
              animate={{ width: "90%" }}
              transition={{ duration: 10, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="relative h-full w-full">
        <img
          src={originalUrl}
          alt="Vehicle"
          className="absolute inset-0 h-full w-full object-contain opacity-25"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
          <AlertCircle className="h-6 w-6 text-red-400" />
          <p className="text-sm font-semibold text-white">Preview failed</p>
          <p className="max-w-xs text-xs text-charcoal-500">
            {error ?? "Please try again"}
          </p>
          <button
            onClick={onRetry}
            className="mt-1 rounded-lg bg-charcoal-800 px-3 py-1.5 text-[11px] font-medium text-brand-400 transition-colors hover:bg-charcoal-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (status === "done" && aiResultUrl) {
    return (
      <div className="relative h-full w-full">
        <div className="absolute left-1/2 top-3 z-20 flex -translate-x-1/2 overflow-hidden rounded-lg border border-charcoal-700/60 bg-[#080c14]/90 p-0.5 shadow-lg backdrop-blur-md">
          <button
            onClick={() => setView("before")}
            className={`relative rounded-md px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
              view === "before"
                ? "bg-charcoal-700 text-white shadow-sm"
                : "text-charcoal-400 hover:text-charcoal-200"
            }`}
          >
            Before
          </button>
          <button
            onClick={() => setView("after")}
            className={`relative flex items-center gap-1 rounded-md px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
              view === "after"
                ? "bg-brand-500/90 text-white shadow-sm"
                : "text-charcoal-400 hover:text-charcoal-200"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            After
          </button>
        </div>

        <div className="relative h-full w-full">
          <img
            src={originalUrl}
            alt="Before"
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${
              view === "before" ? "opacity-100" : "opacity-0"
            }`}
            draggable={false}
          />
          <img
            src={aiResultUrl}
            alt="After"
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${
              view === "after" ? "opacity-100" : "opacity-0"
            }`}
            draggable={false}
          />
        </div>
      </div>
    );
  }

  return (
    <img
      src={originalUrl}
      alt="Vehicle"
      className="absolute inset-0 h-full w-full object-contain"
    />
  );
}
