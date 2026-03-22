"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MessageCircle,
  Camera,
  Download,
  Loader2,
  AlertCircle,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Paintbrush,
  Shield,
  Palette,
  ShieldCheck,
  Wrench,
  Zap,
  CircleDot,
  SunDim,
  Eclipse,
  Layers,
  Check,
} from "lucide-react";
import { ImageUploader } from "./ImageUploader";
import { WrapControls } from "./controls/WrapControls";
import { PaintControls } from "./controls/PaintControls";
import { BlackoutControls } from "./controls/BlackoutControls";
import { TintControls } from "./controls/TintControls";
import { RimsControls } from "./controls/RimsControls";
import { SimpleControls } from "./controls/SimpleControls";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { buildWhatsAppURL, trackAction } from "@/lib/tracking";
import { requestAIPreview, requestComboPreview, imageToBase64 } from "@/lib/vehicle-preview";
import type { EffectType, EffectParams } from "@/lib/canvas-effects";

// ─── Types ──────────────────────────────────────────────────────────────────

interface VehiclePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LoadedImage {
  originalUrl: string;
  imageData: ImageData;
  width: number;
  height: number;
}

type ProcessingStatus = "idle" | "processing" | "done" | "error";

// ─── Service Data ───────────────────────────────────────────────────────────

interface ServiceOption {
  id: EffectType;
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
    icon: <Sparkles className="h-5 w-5" />,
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

export { SERVICES };

// ─── Zone Conflict Map ─────────────────────────────────────────────────────

const SERVICE_ZONES: Record<string, string> = {
  "color-shift": "body",
  "vinyl-wrap": "body",
  "vinyl-blackout": "chrome",
  "window-tint": "windows",
  "rims-powder-coat": "wheels",
  "ceramic-coating": "body-finish",
  "paint-correction": "body-finish",
  "ppf": "body-film",
  "bodywork-repair": "body-surface",
};

const MAX_COMBO_SERVICES = 4;

function getConflictingService(
  serviceId: EffectType,
  selectedServices: Set<EffectType>
): EffectType | null {
  const zone = SERVICE_ZONES[serviceId];
  if (!zone) return null;
  for (const selected of selectedServices) {
    if (selected !== serviceId && SERVICE_ZONES[selected] === zone) {
      return selected;
    }
  }
  return null;
}

// ─── Animation Variants ─────────────────────────────────────────────────────

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const slideIn = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 },
};

// ─── Main Modal ─────────────────────────────────────────────────────────────

export function VehiclePreviewModal({ isOpen, onClose }: VehiclePreviewModalProps) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<"upload" | "preview">("upload");
  const [image, setImage] = useState<LoadedImage | null>(null);

  // ── Single mode state ──
  const [activeService, setActiveService] = useState<EffectType>("color-shift");
  const [params, setParams] = useState<EffectParams>(SERVICES[0].defaultParams);

  // ── Combo mode state ──
  const [comboMode, setComboMode] = useState(false);
  const [selectedServices, setSelectedServices] = useState<Set<EffectType>>(new Set());
  const [comboParams, setComboParams] = useState<Map<EffectType, EffectParams>>(new Map());

  // Sidebar drill-down — null = show service list first so user can choose
  const [expandedService, setExpandedService] = useState<EffectType | null>(null);

  // AI processing state
  const [aiResultUrl, setAiResultUrl] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<ProcessingStatus>("idle");
  const [aiError, setAiError] = useState<string | null>(null);

  const aiCacheRef = useRef<Map<string, string>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  // SSR guard — createPortal needs document.body
  useEffect(() => { setMounted(true); }, []);

  // Body scroll lock
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Escape to close
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // Reset AI state when switching services (single mode only)
  useEffect(() => {
    if (!comboMode) {
      setAiResultUrl(null);
      setAiStatus("idle");
      setAiError(null);
    }
  }, [activeService, comboMode]);

  // ─── Helpers ────────────────────────────────────────────────────────────────

  const getImageBase64 = useCallback(() => {
    if (!image) return null;
    const c = document.createElement("canvas");
    c.width = image.width;
    c.height = image.height;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    ctx.putImageData(image.imageData, 0, 0);
    return imageToBase64(c);
  }, [image]);

  function buildCacheKeyForService(service: EffectType, p: EffectParams): string {
    return [
      service,
      p.color ?? "",
      p.finish ?? "",
      p.brand ?? "",
      p.wrapColorName ?? "",
      (p.blackoutZones ?? []).sort().join(","),
      p.tintPercentage ?? "",
      p.tintArea ?? "",
    ].join(":");
  }

  // ─── Single Mode: Generate ─────────────────────────────────────────────────

  const handleGenerate = useCallback(() => {
    if (!image || step !== "preview") return;

    const cacheKey = buildCacheKeyForService(activeService, params);
    const cached = aiCacheRef.current.get(cacheKey);
    if (cached) {
      setAiResultUrl(cached);
      setAiStatus("done");
      setAiError(null);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setAiStatus("processing");
    setAiError(null);
    setAiResultUrl(null);

    const base64 = getImageBase64();
    if (!base64) return;

    requestAIPreview({
      image: base64,
      service: activeService,
      color: params.color,
      finish: params.finish,
      brand: params.brand,
      wrapColorName: params.wrapColorName,
      blackoutZones: params.blackoutZones,
      tintPercentage: params.tintPercentage,
      tintArea: params.tintArea,
    })
      .then((response) => {
        if (controller.signal.aborted) return;
        aiCacheRef.current.set(cacheKey, response.url);
        setAiResultUrl(response.url);
        setAiStatus("done");
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setAiError(err instanceof Error ? err.message : "AI processing failed");
        setAiStatus("error");
      });
  }, [image, step, activeService, params, getImageBase64]);

  // ─── Combo Mode: Generate ──────────────────────────────────────────────────

  const handleComboGenerate = useCallback(() => {
    if (!image || step !== "preview" || selectedServices.size < 2) return;

    // Build combo cache key
    const sortedServices = [...selectedServices].sort();
    const cacheKey = "combo:" + sortedServices
      .map((s) => buildCacheKeyForService(s, comboParams.get(s) ?? SERVICES.find((sv) => sv.id === s)!.defaultParams))
      .join("|");

    const cached = aiCacheRef.current.get(cacheKey);
    if (cached) {
      setAiResultUrl(cached);
      setAiStatus("done");
      setAiError(null);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setAiStatus("processing");
    setAiError(null);
    setAiResultUrl(null);

    const base64 = getImageBase64();
    if (!base64) return;

    const services = sortedServices.map((serviceId) => {
      const p = comboParams.get(serviceId) ?? SERVICES.find((sv) => sv.id === serviceId)!.defaultParams;
      return {
        service: serviceId,
        color: p.color,
        finish: p.finish,
        brand: p.brand,
        wrapColorName: p.wrapColorName,
        blackoutZones: p.blackoutZones,
        tintPercentage: p.tintPercentage,
        tintArea: p.tintArea,
      };
    });

    requestComboPreview({ image: base64, services })
      .then((response) => {
        if (controller.signal.aborted) return;
        aiCacheRef.current.set(cacheKey, response.url);
        setAiResultUrl(response.url);
        setAiStatus("done");
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setAiError(err instanceof Error ? err.message : "AI processing failed");
        setAiStatus("error");
      });
  }, [image, step, selectedServices, comboParams, getImageBase64]);

  // ─── Event Handlers ────────────────────────────────────────────────────────

  const handleImageLoaded = useCallback((data: LoadedImage) => {
    setImage(data);
    setStep("preview");
    setExpandedService(null);
    aiCacheRef.current.clear();
    setSelectedServices(new Set());
    setComboParams(new Map());
  }, []);

  const handleReset = useCallback(() => {
    setStep("upload");
    setImage(null);
    setAiResultUrl(null);
    setAiStatus("idle");
    setAiError(null);
    setActiveService("color-shift");
    setExpandedService(null);
    setParams(SERVICES[0].defaultParams);
    setComboMode(false);
    setSelectedServices(new Set());
    setComboParams(new Map());
    aiCacheRef.current.clear();
  }, []);

  // Track when AI preview completes (preview-to-WhatsApp funnel)
  useEffect(() => {
    if (aiStatus === "done") {
      const label = comboMode ? `combo: ${comboLabels}` : activeLabel;
      trackAction("vehicle_preview_used", "vehicle-preview", label);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiStatus]);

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
      window.open(aiResultUrl, "_blank");
    }
  }, [aiResultUrl]);

  const handleServiceSelect = useCallback((service: ServiceOption) => {
    setActiveService(service.id);
    setExpandedService(service.id);
    setParams(service.defaultParams);
  }, []);

  const handleComboServiceToggle = useCallback((service: ServiceOption) => {
    setSelectedServices((prev) => {
      const next = new Set(prev);
      if (next.has(service.id)) {
        next.delete(service.id);
        setComboParams((cp) => {
          const ncp = new Map(cp);
          ncp.delete(service.id);
          return ncp;
        });
      } else {
        if (next.size >= MAX_COMBO_SERVICES) return prev;
        // Check zone conflict
        if (getConflictingService(service.id, prev)) return prev;
        next.add(service.id);
        setComboParams((cp) => {
          const ncp = new Map(cp);
          if (!ncp.has(service.id)) {
            ncp.set(service.id, { ...service.defaultParams });
          }
          return ncp;
        });
      }
      return next;
    });
    // Drill into controls for configuration
    setActiveService(service.id);
    setExpandedService(service.id);
  }, []);

  const handleComboParamsChange = useCallback((serviceId: EffectType, newParams: EffectParams) => {
    setComboParams((prev) => {
      const next = new Map(prev);
      next.set(serviceId, newParams);
      return next;
    });
  }, []);

  const handleModeToggle = useCallback((mode: boolean) => {
    setComboMode(mode);
    setExpandedService(null);
    setAiResultUrl(null);
    setAiStatus("idle");
    setAiError(null);
    if (!mode) {
      // Switching to single mode — clear combo state
      setSelectedServices(new Set());
      setComboParams(new Map());
    }
  }, []);

  // ─── Render Controls ────────────────────────────────────────────────────────

  const currentParams = comboMode
    ? (comboParams.get(activeService) ?? SERVICES.find((s) => s.id === activeService)!.defaultParams)
    : params;

  const currentOnParamsChange = comboMode
    ? (p: EffectParams) => handleComboParamsChange(activeService, p)
    : setParams;

  function renderControls() {
    switch (activeService) {
      case "color-shift":
        return <PaintControls params={currentParams} onParamsChange={currentOnParamsChange} />;
      case "vinyl-wrap":
        return <WrapControls params={currentParams} onParamsChange={currentOnParamsChange} />;
      case "vinyl-blackout":
        return <BlackoutControls params={currentParams} onParamsChange={currentOnParamsChange} />;
      case "window-tint":
        return <TintControls params={currentParams} onParamsChange={currentOnParamsChange} />;
      case "rims-powder-coat":
        return <RimsControls params={currentParams} onParamsChange={currentOnParamsChange} />;
      default:
        return <SimpleControls params={currentParams} onParamsChange={currentOnParamsChange} />;
    }
  }

  const activeServiceObj = SERVICES.find((s) => s.id === activeService);
  const activeLabel = activeServiceObj?.label ?? "Service";

  const comboLabels = comboMode
    ? [...selectedServices]
        .map((id) => SERVICES.find((s) => s.id === id)?.label)
        .filter(Boolean)
        .join(", ")
    : activeLabel;

  const previewServiceContext = comboMode ? "combo" : (activeService || "service");
  const whatsappHref = buildWhatsAppURL(
    WHATSAPP_NUMBER,
    comboMode && selectedServices.size > 0
      ? `Hi Ultrashine Auto! I'd like to book the following combo: ${comboLabels} for my vehicle.`
      : `Hi Ultrashine Auto! I'd like to book ${activeLabel} for my vehicle.`,
    `preview-${previewServiceContext}`,
  );

  const hasActiveComboOrService = comboMode
    ? selectedServices.size > 0
    : expandedService !== null;

  const showImageDisplay = comboMode
    ? selectedServices.size > 0 && expandedService !== null
    : expandedService !== null;

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[70] flex h-dvh flex-col bg-[#080c14]"
        >
          {/* ─── Top Bar ─────────────────────────────────────── */}
          <header className="relative z-20 flex shrink-0 items-center justify-between border-b border-charcoal-800/40 px-4 py-2 sm:px-5">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold text-white sm:text-base">
                Ultrashine
              </span>
              <span className="font-display text-sm font-bold text-brand-400 sm:text-base">
                Preview
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {step === "preview" && (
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
                    onClick={() => trackAction("whatsapp_click", "vehicle-preview", comboMode ? comboLabels : activeLabel)}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Book Service</span>
                  </a>
                </>
              )}
              {step === "preview" && (
                <span className="flex items-center gap-1 rounded-md bg-purple-500/15 px-2 py-1 text-[10px] font-bold text-purple-400">
                  <Zap className="h-3 w-3" />
                  AI
                </span>
              )}
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-charcoal-500 transition-colors hover:bg-charcoal-800 hover:text-white"
                aria-label="Close"
              >
                <X className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              </button>
            </div>
          </header>

          {/* ─── Main Content ────────────────────────────────── */}
          <div className="relative z-10 flex min-h-0 flex-1 overflow-hidden">
            <AnimatePresence mode="wait">
              {step === "upload" ? (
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
                    Upload a photo to preview paint, wraps, blackouts, tint &amp; more.
                  </p>
                </motion.div>
              ) : image ? (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex min-h-0 flex-1 flex-col md:flex-row"
                >
                  {/* ── Left Sidebar ─── */}
                  <aside className="order-2 flex max-h-[35vh] shrink-0 flex-col border-t border-charcoal-800/40 bg-[#0b0f18] md:order-1 md:max-h-none md:w-[260px] md:border-r md:border-t-0 lg:w-[300px]">
                    <div className="scrollbar-none flex-1 overflow-y-auto overflow-x-hidden p-2 md:p-2.5">
                      {/* ── Mode Toggle ── */}
                      <div className="mb-2 flex items-center justify-center gap-1 rounded-lg border border-charcoal-800/50 bg-charcoal-900/50 p-0.5">
                        <button
                          onClick={() => handleModeToggle(false)}
                          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-semibold transition-all ${
                            !comboMode
                              ? "bg-charcoal-700 text-white shadow-sm"
                              : "text-charcoal-500 hover:text-charcoal-300"
                          }`}
                        >
                          <Zap className="h-3 w-3" />
                          Single
                        </button>
                        <button
                          onClick={() => handleModeToggle(true)}
                          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-semibold transition-all ${
                            comboMode
                              ? "bg-gradient-to-r from-brand-500/80 to-purple-600/80 text-white shadow-sm"
                              : "text-charcoal-500 hover:text-charcoal-300"
                          }`}
                        >
                          <Layers className="h-3 w-3" />
                          Combo
                        </button>
                      </div>

                      <AnimatePresence mode="wait">
                        {expandedService === null ? (
                          /* ─ Service List ─ */
                          <motion.div
                            key="list"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className="flex flex-col gap-1 md:gap-1"
                          >
                            {/* Mobile: compact grid */}
                            <div className="grid grid-cols-3 gap-1.5 md:hidden">
                              {SERVICES.map((service) => {
                                const isActive = comboMode
                                  ? selectedServices.has(service.id)
                                  : activeService === service.id;
                                const conflict = comboMode
                                  ? getConflictingService(service.id, selectedServices)
                                  : null;
                                const isDisabled = comboMode && !selectedServices.has(service.id) && (
                                  conflict !== null || selectedServices.size >= MAX_COMBO_SERVICES
                                );
                                return (
                                  <button
                                    key={service.id}
                                    onClick={() =>
                                      comboMode
                                        ? !isDisabled && handleComboServiceToggle(service)
                                        : handleServiceSelect(service)
                                    }
                                    disabled={isDisabled}
                                    className={`group relative flex flex-col items-center gap-1 rounded-xl px-1.5 py-2 transition-all duration-200 ${
                                      isDisabled
                                        ? "cursor-not-allowed opacity-35"
                                        : isActive
                                        ? "bg-charcoal-800/80 ring-1 ring-brand-400/25"
                                        : "bg-charcoal-800/30 active:scale-95"
                                    }`}
                                  >
                                    {comboMode && selectedServices.has(service.id) && (
                                      <div className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-400">
                                        <Check className="h-2.5 w-2.5 text-white" />
                                      </div>
                                    )}
                                    <div
                                      className={`flex shrink-0 items-center justify-center rounded-lg p-1.5 ${
                                        isActive
                                          ? "bg-brand-400/15 text-brand-400"
                                          : "bg-charcoal-700/50 text-charcoal-500"
                                      }`}
                                    >
                                      {service.icon}
                                    </div>
                                    <span className={`text-center text-[10px] font-medium leading-tight ${isActive ? "text-white" : "text-charcoal-400"}`}>
                                      {service.label}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Desktop: categorized list */}
                            <div className="hidden md:flex md:flex-col md:gap-1">
                              {SERVICE_CATEGORIES.map((category) => {
                                const categoryServices = SERVICES.filter((s) => s.category === category);
                                return (
                                  <div key={category}>
                                    <p className="mb-1 mt-2 px-2 text-[9px] font-bold uppercase tracking-widest text-charcoal-600 first:mt-0">
                                      {category}
                                    </p>
                                    {categoryServices.map((service) => {
                                      const isActive = comboMode
                                        ? selectedServices.has(service.id)
                                        : activeService === service.id;
                                      const conflict = comboMode
                                        ? getConflictingService(service.id, selectedServices)
                                        : null;
                                      const conflictLabel = conflict
                                        ? SERVICES.find((s) => s.id === conflict)?.label
                                        : null;
                                      const isDisabled = comboMode && !selectedServices.has(service.id) && (
                                        conflict !== null || selectedServices.size >= MAX_COMBO_SERVICES
                                      );
                                      return (
                                        <button
                                          key={service.id}
                                          onClick={() =>
                                            comboMode
                                              ? !isDisabled && handleComboServiceToggle(service)
                                              : handleServiceSelect(service)
                                          }
                                          disabled={isDisabled}
                                          title={
                                            isDisabled && conflictLabel
                                              ? `Conflicts with ${conflictLabel}`
                                              : isDisabled
                                              ? `Max ${MAX_COMBO_SERVICES} services`
                                              : undefined
                                          }
                                          className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-200 ${
                                            isDisabled
                                              ? "cursor-not-allowed opacity-35"
                                              : isActive
                                              ? "bg-charcoal-800/80 ring-1 ring-brand-400/25"
                                              : "bg-charcoal-800/30 hover:bg-charcoal-800/60"
                                          }`}
                                        >
                                          {/* Combo checkbox */}
                                          {comboMode && (
                                            <div
                                              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-all ${
                                                selectedServices.has(service.id)
                                                  ? "border-brand-400 bg-brand-400"
                                                  : "border-charcoal-600 bg-charcoal-800/50"
                                              }`}
                                            >
                                              {selectedServices.has(service.id) && (
                                                <Check className="h-3 w-3 text-white" />
                                              )}
                                            </div>
                                          )}
                                          <div
                                            className={`flex shrink-0 items-center justify-center rounded-lg p-2 ${
                                              isActive
                                                ? "bg-brand-400/15 text-brand-400"
                                                : "bg-charcoal-700/50 text-charcoal-500 group-hover:text-charcoal-300"
                                            }`}
                                          >
                                            {service.icon}
                                          </div>
                                          <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                              <span className={`text-[13px] font-semibold ${isActive ? "text-white" : "text-charcoal-200"}`}>
                                                {service.label}
                                              </span>
                                              <Zap className="h-3 w-3 shrink-0 text-purple-400" />
                                            </div>
                                            <p className="mt-0.5 text-[11px] text-charcoal-500">
                                              {isDisabled && conflictLabel
                                                ? `Conflicts with ${conflictLabel}`
                                                : service.subtitle}
                                            </p>
                                          </div>
                                          <ChevronRight className={`ml-auto h-4 w-4 shrink-0 ${isActive ? "text-charcoal-400" : "text-charcoal-700"}`} />
                                        </button>
                                      );
                                    })}
                                  </div>
                                );
                              })}
                            </div>

                            {/* Combo: sticky generate bar */}
                            {comboMode && selectedServices.size >= 2 && (
                              <div className="mt-2 sticky bottom-0">
                                <button
                                  onClick={handleComboGenerate}
                                  disabled={aiStatus === "processing"}
                                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-purple-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:from-brand-400 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {aiStatus === "processing" ? (
                                    <>
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                      Generating Combo...
                                    </>
                                  ) : (
                                    <>
                                      <Layers className="h-4 w-4" />
                                      Generate Combo ({selectedServices.size})
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </motion.div>
                        ) : (
                          /* ─ Service Detail ─ */
                          <motion.div
                            key={`detail-${expandedService}`}
                            variants={slideIn}
                            initial="hidden"
                            animate="visible"
                            exit="hidden"
                            transition={{ duration: 0.15 }}
                            className="flex flex-col gap-3"
                          >
                            <button
                              onClick={() => setExpandedService(null)}
                              className="flex items-center gap-1 text-[11px] font-medium text-charcoal-500 transition-colors hover:text-white"
                            >
                              <ChevronLeft className="h-3.5 w-3.5" />
                              Back to Services
                            </button>

                            <div className="flex items-center gap-3 rounded-xl bg-charcoal-800/50 px-3.5 py-2.5">
                              <div className="rounded-lg bg-brand-400/15 p-2 text-brand-400">
                                {activeServiceObj?.icon}
                              </div>
                              <div className="min-w-0 flex-1">
                                <h3 className="text-[13px] font-bold text-white">{activeLabel}</h3>
                                <p className="text-[11px] text-charcoal-500">{activeServiceObj?.subtitle}</p>
                              </div>
                              {comboMode && selectedServices.has(activeService) ? (
                                <span className="flex items-center gap-1 rounded bg-brand-400/15 px-1.5 py-0.5 text-[10px] font-bold text-brand-400">
                                  <Check className="h-2.5 w-2.5" /> Selected
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 rounded bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-bold text-purple-400">
                                  <Zap className="h-2.5 w-2.5" /> AI
                                </span>
                              )}
                            </div>

                            {renderControls()}

                            {/* Generate button */}
                            {comboMode ? (
                              <>
                                {/* Show selected services summary in combo detail */}
                                {selectedServices.size > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {[...selectedServices].map((sId) => {
                                      const svc = SERVICES.find((s) => s.id === sId);
                                      if (!svc) return null;
                                      return (
                                        <span
                                          key={sId}
                                          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold ${
                                            sId === activeService
                                              ? "bg-brand-400/20 text-brand-400"
                                              : "bg-charcoal-800 text-charcoal-400"
                                          }`}
                                        >
                                          {svc.icon}
                                          {svc.label}
                                        </span>
                                      );
                                    })}
                                  </div>
                                )}
                                {selectedServices.size >= 2 && (
                                  <button
                                    onClick={handleComboGenerate}
                                    disabled={aiStatus === "processing"}
                                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-purple-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:from-brand-400 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    {aiStatus === "processing" ? (
                                      <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Generating Combo...
                                      </>
                                    ) : (
                                      <>
                                        <Layers className="h-4 w-4" />
                                        Generate Combo ({selectedServices.size})
                                      </>
                                    )}
                                  </button>
                                )}
                                {selectedServices.size < 2 && (
                                  <p className="mt-1 text-center text-[11px] text-charcoal-500">
                                    Select at least 2 services to generate a combo preview
                                  </p>
                                )}
                              </>
                            ) : (
                              <button
                                onClick={handleGenerate}
                                disabled={aiStatus === "processing"}
                                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-purple-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:from-brand-400 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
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

                  {/* ── Right Panel (image) ─── */}
                  <div className="order-1 flex min-h-0 flex-1 flex-col md:order-2">
                    <div className="relative min-h-0 flex-1">
                      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[50%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-400/[0.02] blur-3xl" />

                      <div className="absolute inset-2 overflow-hidden rounded-xl bg-charcoal-900/40 ring-1 ring-charcoal-800/50 sm:inset-3 md:inset-5">
                        {!hasActiveComboOrService && aiStatus === "idle" && !aiResultUrl ? (
                          /* No service selected yet — show original with prompt */
                          <div className="flex h-full w-full items-center justify-center">
                            <img src={image.originalUrl} alt="Vehicle" className="max-h-full max-w-full object-contain" />
                            <div className="absolute inset-x-0 bottom-3 flex justify-center">
                              <span className="rounded-lg bg-[#080c14]/80 px-3 py-1.5 text-[11px] font-medium text-charcoal-400 backdrop-blur-sm">
                                {comboMode ? "Select services to combine" : "Select a service to preview"}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <AIImageDisplay
                            originalUrl={image.originalUrl}
                            aiResultUrl={aiResultUrl}
                            status={aiStatus}
                            error={aiError}
                            comboMode={comboMode}
                            comboCount={selectedServices.size}
                          />
                        )}
                      </div>
                    </div>

                    {/* Bottom thumbnails */}
                    {(hasActiveComboOrService || aiResultUrl) && (
                      <div className="flex shrink-0 items-center justify-center gap-2.5 border-t border-charcoal-800/30 px-3 py-2">
                        {aiResultUrl && (
                          <div className="relative overflow-hidden rounded-lg ring-2 ring-brand-400/50">
                            <img src={aiResultUrl} alt="Preview" className="h-11 w-[72px] object-cover sm:h-12 sm:w-20" />
                            <span className="absolute inset-x-0 bottom-0 bg-charcoal-900/80 py-px text-center text-[8px] font-bold uppercase tracking-wider text-brand-400 backdrop-blur-sm">
                              {comboMode ? `Combo (${selectedServices.size})` : activeLabel}
                            </span>
                          </div>
                        )}
                        <div className="relative overflow-hidden rounded-lg ring-2 ring-charcoal-700/60">
                          <img src={image.originalUrl} alt="Original" className="h-11 w-[72px] object-cover sm:h-12 sm:w-20" />
                          <span className="absolute inset-x-0 bottom-0 bg-charcoal-900/80 py-px text-center text-[8px] font-bold uppercase tracking-wider text-charcoal-500 backdrop-blur-sm">
                            Original
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

// ─── AI Image Display ───────────────────────────────────────────────────────

interface AIImageDisplayProps {
  originalUrl: string;
  aiResultUrl: string | null;
  status: ProcessingStatus;
  error: string | null;
  comboMode?: boolean;
  comboCount?: number;
}

function AIImageDisplay({ originalUrl, aiResultUrl, status, error, comboMode, comboCount }: AIImageDisplayProps) {
  if (status === "processing") {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <img src={originalUrl} alt="Vehicle" className="max-h-full max-w-full object-contain opacity-25" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          <div className="relative">
            <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
            <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 animate-pulse text-purple-400" />
          </div>
          <p className="text-sm font-semibold text-white">
            {comboMode ? `AI is generating combo preview (${comboCount} services)...` : "AI is generating preview..."}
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
      <div className="relative flex h-full w-full items-center justify-center">
        <img src={originalUrl} alt="Vehicle" className="max-h-full max-w-full object-contain opacity-25" />
        <div className="absolute flex flex-col items-center gap-2 p-4 text-center">
          <AlertCircle className="h-6 w-6 text-red-400" />
          <p className="text-sm font-semibold text-white">Preview failed</p>
          <p className="max-w-xs text-xs text-charcoal-500">{error ?? "Please try again"}</p>
        </div>
      </div>
    );
  }

  if (status === "done" && aiResultUrl) {
    return <BeforeAfterImage beforeUrl={originalUrl} afterUrl={aiResultUrl} />;
  }

  return <img src={originalUrl} alt="Vehicle" className="max-h-full max-w-full object-contain" />;
}

// ─── Before/After Toggle ────────────────────────────────────────────────────

function BeforeAfterImage({ beforeUrl, afterUrl }: { beforeUrl: string; afterUrl: string }) {
  const [view, setView] = useState<"after" | "before">("after");

  return (
    <div className="relative flex h-full w-full flex-col">
      {/* Toggle tabs */}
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
          src={beforeUrl}
          alt="Before"
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${
            view === "before" ? "opacity-100" : "opacity-0"
          }`}
          draggable={false}
        />
        <img
          src={afterUrl}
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
