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
  ChevronLeft,
  ChevronRight,
  Paintbrush,
  Shield,
  Palette,
  ShieldCheck,
  Wrench,
  Zap,
  CircleDot,
  SunDim,
  Eclipse,
  Check,
  Cog,
} from "lucide-react";
import Link from "next/link";
import { ImageUploader } from "@/components/features/VehiclePreview/ImageUploader";
import { WrapControls } from "@/components/features/VehiclePreview/controls/WrapControls";
import { PaintControls } from "@/components/features/VehiclePreview/controls/PaintControls";
import { BlackoutControls } from "@/components/features/VehiclePreview/controls/BlackoutControls";
import { TintControls } from "@/components/features/VehiclePreview/controls/TintControls";
import { RimsControls } from "@/components/features/VehiclePreview/controls/RimsControls";
import { SimpleControls } from "@/components/features/VehiclePreview/controls/SimpleControls";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { buildWhatsAppURL, trackAction } from "@/lib/tracking";
import { requestAIPreview, imageToBase64 } from "@/lib/vehicle-preview";
import { urlFor } from "@/sanity/lib/image";
import type { SanityWheelProduct } from "@/sanity/lib/types";
import type { EffectType, EffectParams } from "@/lib/canvas-effects";

// ─── Types ──────────────────────────────────────────────────────────────────

interface LoadedImage {
  originalUrl: string;
  imageData: ImageData;
  width: number;
  height: number;
}

type ProcessingStatus = "idle" | "processing" | "done" | "error";

// "rim-swap" is handled by the API but not in the EffectType union
type ServiceId = EffectType | "rim-swap";

// ─── Service Data ───────────────────────────────────────────────────────────

interface ServiceOption {
  id: ServiceId;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  category: string;
  defaultParams: EffectParams;
}

const SERVICES: ServiceOption[] = [
  {
    id: "color-shift",
    label: "Paint Color",
    subtitle: "Full respray preview",
    icon: <Paintbrush className="h-5 w-5" />,
    category: "Color & Wraps",
    defaultParams: { intensity: 70, color: "#E74C3C" },
  },
  {
    id: "vinyl-wrap",
    label: "Vinyl Wrap",
    subtitle: "Brand wraps & finishes",
    icon: <Palette className="h-5 w-5" />,
    category: "Color & Wraps",
    defaultParams: { intensity: 65, color: "#1A237E", finish: "gloss", brand: "3m" },
  },
  {
    id: "vinyl-blackout",
    label: "Vinyl Blackout",
    subtitle: "Chrome delete package",
    icon: <Eclipse className="h-5 w-5" />,
    category: "Blackouts & Tint",
    defaultParams: { intensity: 100, blackoutZones: [] },
  },
  {
    id: "window-tint",
    label: "Window Tint",
    subtitle: "Darkness preview",
    icon: <SunDim className="h-5 w-5" />,
    category: "Blackouts & Tint",
    defaultParams: { intensity: 100, tintPercentage: 35, tintArea: "side" },
  },
  {
    id: "rims-powder-coat",
    label: "Rims Powder Coat",
    subtitle: "Wheel color change",
    icon: <CircleDot className="h-5 w-5" />,
    category: "Wheels",
    defaultParams: { intensity: 100, color: "#1A1A1A" },
  },
  {
    id: "ceramic-coating",
    label: "Ceramic Coating",
    subtitle: "Deep wet-look gloss",
    icon: <Shield className="h-5 w-5" />,
    category: "Protection",
    defaultParams: { intensity: 60 },
  },
  {
    id: "paint-correction",
    label: "Paint Correction",
    subtitle: "Swirl & scratch removal",
    icon: <Zap className="h-5 w-5" />,
    category: "Protection",
    defaultParams: { intensity: 50 },
  },
  {
    id: "ppf",
    label: "PPF",
    subtitle: "Paint protection film",
    icon: <ShieldCheck className="h-5 w-5" />,
    category: "Protection",
    defaultParams: { intensity: 50 },
  },
  {
    id: "bodywork-repair",
    label: "Bodywork Repair",
    subtitle: "Dent & damage removal",
    icon: <Wrench className="h-5 w-5" />,
    category: "Repair",
    defaultParams: { intensity: 100 },
  },
];

const SERVICE_CATEGORIES = [
  "Color & Wraps",
  "Blackouts & Tint",
  "Wheels",
  "Protection",
  "Repair",
];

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

  // Service selection state
  const [activeService, setActiveService] = useState<ServiceId | null>(null);
  const [params, setParams] = useState<EffectParams>({ intensity: 70, color: "#E74C3C" });

  // VF wheel selection (only used when activeService === "rim-swap")
  const [selectedWheel, setSelectedWheel] = useState<SanityWheelProduct | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);

  // AI state
  const [aiResultUrl, setAiResultUrl] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<ProcessingStatus>("idle");
  const [aiError, setAiError] = useState<string | null>(null);
  const [view, setView] = useState<"after" | "before">("after");

  const aiCacheRef = useRef<Map<string, string>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  // ── Handlers ────────────────────────────────────────────────────────────

  const handleImageLoaded = useCallback((data: LoadedImage) => {
    setImage(data);
    aiCacheRef.current.clear();
    setAiResultUrl(null);
    setAiStatus("idle");
  }, []);

  const handleReset = useCallback(() => {
    setImage(null);
    setActiveService(null);
    setSelectedWheel(null);
    setSelectedSize(null);
    setAiResultUrl(null);
    setAiStatus("idle");
    setAiError(null);
    setParams({ intensity: 70, color: "#E74C3C" });
    aiCacheRef.current.clear();
  }, []);

  const handleServiceSelect = useCallback((service: ServiceOption) => {
    setActiveService(service.id);
    setParams(service.defaultParams);
    setSelectedWheel(null);
    setSelectedSize(null);
    setAiResultUrl(null);
    setAiStatus("idle");
    setAiError(null);
  }, []);

  const handleDownload = useCallback(async () => {
    if (!aiResultUrl) return;
    try {
      const res = await fetch(aiResultUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ultrashine-preview-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: open in new tab
      window.open(aiResultUrl, "_blank");
    }
  }, [aiResultUrl]);

  const handleBackToServices = useCallback(() => {
    setActiveService(null);
    setSelectedWheel(null);
    setSelectedSize(null);
    setAiResultUrl(null);
    setAiStatus("idle");
    setAiError(null);
  }, []);

  const handleWheelSelect = useCallback((wheel: SanityWheelProduct) => {
    setActiveService("rim-swap");
    setSelectedWheel(wheel);
    const sizes = getSizesForWheel(wheel);
    const nextSize = pickDefaultSize(sizes);
    setSelectedSize(nextSize);
    const cached = aiCacheRef.current.get(rimSwapCacheKey(wheel._id, nextSize));
    if (cached) {
      setAiResultUrl(cached);
      setAiStatus("done");
      setAiError(null);
      setView("after");
    } else {
      setAiResultUrl(null);
      setAiStatus("idle");
      setAiError(null);
    }
  }, []);

  const handleSizeSelect = useCallback(
    (size: number) => {
      if (!selectedWheel) return;
      setSelectedSize(size);
      const cached = aiCacheRef.current.get(rimSwapCacheKey(selectedWheel._id, size));
      if (cached) {
        setAiResultUrl(cached);
        setAiStatus("done");
        setAiError(null);
        setView("after");
      } else {
        setAiResultUrl(null);
        setAiStatus("idle");
        setAiError(null);
      }
    },
    [selectedWheel],
  );

  const handleGenerate = useCallback(() => {
    if (!image) return;

    // Build cache key
    let cacheKey: string;
    if (activeService === "rim-swap" && selectedWheel) {
      const size = selectedSize ?? pickDefaultSize(getSizesForWheel(selectedWheel));
      cacheKey = rimSwapCacheKey(selectedWheel._id, size);
    } else if (activeService) {
      cacheKey = [
        activeService,
        params.color ?? "",
        params.finish ?? "",
        params.brand ?? "",
        params.wrapColorName ?? "",
        (params.blackoutZones ?? []).sort().join(","),
        params.tintPercentage ?? "",
        params.tintArea ?? "",
      ].join(":");
    } else {
      return;
    }

    const cached = aiCacheRef.current.get(cacheKey);
    if (cached) {
      setAiResultUrl(cached);
      setAiStatus("done");
      setView("after");
      return;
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

    // For rim-swap, fetch the wheel image as base64 to send as reference
    const buildRequest = async (): Promise<Parameters<typeof requestAIPreview>[0]> => {
      if (activeService === "rim-swap" && selectedWheel) {
        let wheelImageBase64: string | undefined;
        if (selectedWheel.image) {
          try {
            const wheelUrl = urlFor(selectedWheel.image).width(512).height(512).url();
            const res = await fetch(wheelUrl);
            const blob = await res.blob();
            wheelImageBase64 = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(blob);
            });
          } catch {
            // Fall back to text-only if image fetch fails
          }
        }
        const sizeToSend =
          selectedSize ?? pickDefaultSize(getSizesForWheel(selectedWheel));
        return {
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
          wheelSize: sizeToSend,
        };
      }
      return {
        image: base64,
        service: activeService as EffectType,
        color: params.color,
        finish: params.finish,
        brand: params.brand,
        wrapColorName: params.wrapColorName,
        blackoutZones: params.blackoutZones,
        tintPercentage: params.tintPercentage,
        tintArea: params.tintArea,
      };
    };

    buildRequest().then((requestParams) => requestAIPreview(requestParams))
      .then((response) => {
        if (controller.signal.aborted) return;
        aiCacheRef.current.set(cacheKey, response.url);
        setAiResultUrl(response.url);
        setAiStatus("done");
        setView("after");
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setAiError(err instanceof Error ? err.message : "AI processing failed");
        setAiStatus("error");
      });
  }, [image, activeService, selectedWheel, selectedSize, params]);

  // ── Controls renderer ─────────────────────────────────────────────────

  function renderControls() {
    switch (activeService) {
      case "color-shift":
        return <PaintControls params={params} onParamsChange={setParams} />;
      case "vinyl-wrap":
        return <WrapControls params={params} onParamsChange={setParams} />;
      case "vinyl-blackout":
        return <BlackoutControls params={params} onParamsChange={setParams} />;
      case "window-tint":
        return <TintControls params={params} onParamsChange={setParams} />;
      case "rims-powder-coat":
        return <RimsControls params={params} onParamsChange={setParams} />;
      case "rim-swap":
        return renderVFWheelSelector();
      default:
        return <SimpleControls params={params} onParamsChange={setParams} />;
    }
  }

  function renderVFWheelSelector() {
    const hasAnyCachedSize = (wheelId: string): boolean => {
      const prefix = `rim-swap:${wheelId}:`;
      for (const key of aiCacheRef.current.keys()) {
        if (key.startsWith(prefix)) return true;
      }
      return false;
    };

    const sizesForSelected = getSizesForWheel(selectedWheel);

    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-charcoal-600">
          Select Wheel
        </p>
        {/* Mobile: horizontal scroll with compact cards */}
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
                      src={urlFor(wheel.image).width(200).height(200).url()}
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
                <span className={`w-full truncate text-center text-[9px] font-semibold leading-tight ${isSelected ? "text-white" : "text-charcoal-400"}`}>
                  {wheel.model}
                </span>
              </button>
            );
          })}
        </div>
        {/* Desktop: vertical list with prominent images */}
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
                      src={urlFor(wheel.image).width(200).height(200).url()}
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
                  <span className={`text-[13px] font-semibold ${isSelected ? "text-white" : "text-charcoal-300"}`}>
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
                        <span key={i} className="rounded bg-charcoal-700/50 px-1.5 py-0.5 text-[9px] text-charcoal-500">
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

        {/* ── Size selector — appears once a wheel is picked ── */}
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
                        isActive ? "text-white" : "text-charcoal-300"
                      }`}
                    >
                      {size}
                      <span
                        className={`ml-0.5 text-[9px] font-semibold ${
                          isActive ? "text-brand-400" : "text-charcoal-600"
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
    );
  }

  // ── Derived values ────────────────────────────────────────────────────

  const activeServiceObj = SERVICES.find((s) => s.id === activeService);
  const activeLabel =
    activeService === "rim-swap"
      ? `VF ${selectedWheel?.model ?? "Wheels"}${selectedSize ? ` ${selectedSize}"` : ""}`
      : activeServiceObj?.label ?? "Service";

  const whatsappHref = buildWhatsAppURL(
    WHATSAPP_NUMBER,
    activeService === "rim-swap" && selectedWheel
      ? `Hi Ultrashine Auto! I'm interested in the Velocity Forged ${selectedWheel.model}${selectedSize ? ` in ${selectedSize}"` : ""} wheels for my vehicle.`
      : `Hi Ultrashine Auto! I'd like to book ${activeLabel} for my vehicle.`,
  );

  const canGenerate =
    activeService === "rim-swap"
      ? !!selectedWheel && selectedSize !== null
      : !!activeService;

  // ── Render ────────────────────────────────────────────────────────────

  const hasActiveService = activeService !== null;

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
              Ultrashine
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
                onClick={() => trackAction("whatsapp_click", "rim-preview", activeLabel)}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Book Service</span>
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
                Upload a photo to preview paint, wraps, tint, wheels &amp; more
                — all powered by AI.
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
              {/* ── Sidebar (bottom on mobile, left on desktop) ─── */}
              <aside className="order-2 flex max-h-[28vh] shrink-0 flex-col border-t border-charcoal-800/40 bg-[#0b0f18] md:order-1 md:max-h-none md:w-[260px] md:border-r md:border-t-0 lg:w-[300px]">
                <div className="scrollbar-none flex-1 overflow-y-auto overflow-x-hidden p-2 md:p-2.5">
                  <AnimatePresence mode="wait">
                    {activeService === null ? (
                      <motion.div
                        key="service-list"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="flex flex-col gap-1"
                      >
                        {/* Mobile: compact 3-column grid */}
                        <div className="grid grid-cols-3 gap-1.5 md:hidden">
                          {SERVICES.map((service) => (
                            <button
                              key={service.id}
                              onClick={() => handleServiceSelect(service)}
                              className="group flex flex-col items-center gap-1 rounded-xl bg-charcoal-800/30 px-1.5 py-2 transition-all active:scale-95"
                            >
                              <div className="flex shrink-0 items-center justify-center rounded-lg bg-charcoal-700/50 p-1.5 text-charcoal-500">
                                {service.icon}
                              </div>
                              <span className="text-center text-[10px] font-medium leading-tight text-charcoal-400">
                                {service.label}
                              </span>
                            </button>
                          ))}
                          {/* VF Wheels */}
                          {wheels.length > 0 && (
                            <button
                              onClick={() => {
                                setActiveService("rim-swap");
                                setAiResultUrl(null);
                                setAiStatus("idle");
                                setAiError(null);
                              }}
                              className="group flex flex-col items-center gap-1 rounded-xl bg-charcoal-800/30 px-1.5 py-2 ring-1 ring-brand-400/20 transition-all active:scale-95"
                            >
                              <div className="flex shrink-0 items-center justify-center rounded-lg bg-brand-400/10 p-1.5 text-brand-400">
                                <Cog className="h-5 w-5" />
                              </div>
                              <span className="text-center text-[10px] font-medium leading-tight text-brand-400">
                                VF Wheels
                              </span>
                            </button>
                          )}
                        </div>

                        {/* Desktop: categorized list */}
                        <div className="hidden md:flex md:flex-col md:gap-1">
                          {SERVICE_CATEGORIES.map((category) => {
                            const catServices = SERVICES.filter(
                              (s) => s.category === category
                            );
                            return (
                              <div key={category}>
                                <p className="mb-1 mt-2.5 px-2 text-[9px] font-bold uppercase tracking-widest text-charcoal-600 first:mt-0">
                                  {category}
                                </p>
                                {catServices.map((service) => (
                                  <button
                                    key={service.id}
                                    onClick={() => handleServiceSelect(service)}
                                    className="group flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-200 bg-charcoal-800/30 hover:bg-charcoal-800/60"
                                  >
                                    <div className="flex shrink-0 items-center justify-center rounded-lg bg-charcoal-700/50 p-2 text-charcoal-500 group-hover:text-charcoal-300">
                                      {service.icon}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[13px] font-semibold text-charcoal-200">
                                          {service.label}
                                        </span>
                                        <Zap className="h-3 w-3 shrink-0 text-purple-400" />
                                      </div>
                                      <p className="mt-0.5 text-[11px] text-charcoal-500">
                                        {service.subtitle}
                                      </p>
                                    </div>
                                    <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-charcoal-700" />
                                  </button>
                                ))}
                                {/* Add VF Rim Swap under Wheels category */}
                                {category === "Wheels" && wheels.length > 0 && (
                                  <button
                                    onClick={() => {
                                      setActiveService("rim-swap");
                                      setAiResultUrl(null);
                                      setAiStatus("idle");
                                      setAiError(null);
                                    }}
                                    className="group flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-200 bg-charcoal-800/30 hover:bg-charcoal-800/60"
                                  >
                                    <div className="flex shrink-0 items-center justify-center rounded-lg bg-charcoal-700/50 p-2 text-charcoal-500 group-hover:text-charcoal-300">
                                      <Cog className="h-5 w-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[13px] font-semibold text-charcoal-200">
                                          Velocity Forged
                                        </span>
                                        <span className="rounded bg-brand-400/15 px-1 py-0.5 text-[8px] font-bold text-brand-400">
                                          EXCLUSIVE
                                        </span>
                                      </div>
                                      <p className="mt-0.5 text-[11px] text-charcoal-500">
                                        Premium bespoke wheel swap
                                      </p>
                                    </div>
                                    <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-charcoal-700" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`controls-${activeService}`}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                        transition={{ duration: 0.15 }}
                        className="flex flex-col gap-2"
                      >
                        {/* Back button — always visible on both mobile and desktop */}
                        <button
                          onClick={handleBackToServices}
                          className="flex items-center gap-1 text-[11px] font-medium text-charcoal-500 transition-colors hover:text-white"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          Back to Services
                        </button>

                        {/* Service header card — consistent on all sizes */}
                        <div className="flex items-center gap-3 rounded-xl bg-charcoal-800/50 px-3 py-2 md:px-3.5 md:py-2.5">
                          <div className="rounded-lg bg-brand-400/15 p-1.5 text-brand-400 md:p-2">
                            {activeService === "rim-swap" ? (
                              <Cog className="h-4 w-4 md:h-5 md:w-5" />
                            ) : (
                              activeServiceObj?.icon
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-xs font-bold text-white md:text-[13px]">
                              {activeService === "rim-swap"
                                ? "Velocity Forged"
                                : activeLabel}
                            </h3>
                            <p className="text-[10px] text-charcoal-500 md:text-[11px]">
                              {activeService === "rim-swap"
                                ? "Premium bespoke wheel swap"
                                : activeServiceObj?.subtitle}
                            </p>
                          </div>
                          <span className="flex items-center gap-1 rounded bg-purple-500/15 px-1.5 py-0.5 text-[9px] font-bold text-purple-400 md:text-[10px]">
                            <Zap className="h-2.5 w-2.5" /> AI
                          </span>
                        </div>

                        {renderControls()}

                        {/* Desktop only: generate button inside sidebar */}
                        {canGenerate && (
                          <button
                            onClick={handleGenerate}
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
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </aside>

              {/* ── Image Panel (top on mobile, right on desktop) ─── */}
              <div className="order-1 flex min-h-0 flex-1 flex-col md:order-2">
                <div className="relative min-h-0 flex-1 p-1.5 sm:p-2 md:p-5">
                  <div className="pointer-events-none absolute left-1/2 top-1/2 h-[50%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-400/[0.02] blur-3xl" />

                  <div className="relative h-full w-full overflow-hidden rounded-xl bg-charcoal-900/40 ring-1 ring-charcoal-800/50">
                    {!hasActiveService && aiStatus === "idle" && !aiResultUrl ? (
                      <>
                        <img
                          src={image.originalUrl}
                          alt="Vehicle"
                          className="absolute inset-0 h-full w-full object-contain"
                        />
                        <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center">
                          <span className="rounded-lg bg-[#080c14]/80 px-3 py-1.5 text-[11px] font-medium text-charcoal-400 backdrop-blur-sm">
                            Select a service to preview
                          </span>
                        </div>
                      </>
                    ) : (
                      <RimAIImageDisplay
                        originalUrl={image.originalUrl}
                        aiResultUrl={aiResultUrl}
                        status={aiStatus}
                        error={aiError}
                        onRetry={handleGenerate}
                      />
                    )}
                  </div>
                </div>

                {/* Bottom thumbnails */}
                {(hasActiveService || aiResultUrl) && (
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

      {/* Mobile: fixed bottom bar for generate button — always visible */}
      {image && activeService !== null && canGenerate && (
        <div className="shrink-0 border-t border-charcoal-800/40 bg-[#0b0f18] px-3 pb-[env(safe-area-inset-bottom,8px)] pt-2 md:hidden">
          <button
            onClick={handleGenerate}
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
                onClick={handleDownload}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-charcoal-700/60 bg-charcoal-800/50 px-3 py-2 text-[11px] font-semibold text-charcoal-300 transition-all hover:bg-charcoal-700 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-semibold text-white transition-all hover:bg-emerald-500"
                onClick={() => trackAction("whatsapp_click", "rim-preview", activeLabel)}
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
        {/* Before/After toggle */}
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

        {/* Image display with crossfade */}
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
