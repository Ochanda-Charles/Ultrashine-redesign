"use client";

import { useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  AlertCircle,
  Sparkles,
  MessageCircle,
  Camera,
  Check,
} from "lucide-react";
import { ImageUploader } from "./ImageUploader";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { buildWhatsAppURL, trackAction } from "@/lib/tracking";
import { requestAIPreview, imageToBase64 } from "@/lib/vehicle-preview";
import { urlFor } from "@/sanity/lib/image";
import {
  fadeInUp,
  smoothTransition,
  viewportOnce,
} from "@/lib/animations";
import type { SanityWheelProduct } from "@/sanity/lib/types";

// ─── Types ──────────────────────────────────────────────────────────────────

interface LoadedImage {
  originalUrl: string;
  imageData: ImageData;
  width: number;
  height: number;
}

type ProcessingStatus = "idle" | "processing" | "done" | "error";

// ─── Component ──────────────────────────────────────────────────────────────

interface RimPreviewSectionProps {
  wheels: SanityWheelProduct[];
}

export function RimPreviewSection({ wheels }: RimPreviewSectionProps) {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [selectedWheel, setSelectedWheel] = useState<SanityWheelProduct | null>(null);
  const [aiResultUrl, setAiResultUrl] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<ProcessingStatus>("idle");
  const [aiError, setAiError] = useState<string | null>(null);
  const [view, setView] = useState<"after" | "before">("after");

  const aiCacheRef = useRef<Map<string, string>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  const handleImageLoaded = useCallback((data: LoadedImage) => {
    setImage(data);
    aiCacheRef.current.clear();
    setAiResultUrl(null);
    setAiStatus("idle");
  }, []);

  const handleReset = useCallback(() => {
    setImage(null);
    setSelectedWheel(null);
    setAiResultUrl(null);
    setAiStatus("idle");
    setAiError(null);
    aiCacheRef.current.clear();
  }, []);

  const handleWheelSelect = useCallback((wheel: SanityWheelProduct) => {
    setSelectedWheel(wheel);
    // Show cached result if available
    const cached = aiCacheRef.current.get(wheel._id);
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

  const handleGenerate = useCallback(() => {
    if (!image || !selectedWheel) return;

    // Check cache first
    const cached = aiCacheRef.current.get(selectedWheel._id);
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

    requestAIPreview({
      image: imageToBase64(c),
      service: "rim-swap" as any,
      wheelModel: selectedWheel.model,
      wheelDescription: [
        selectedWheel.description,
        ...(selectedWheel.specs ?? []),
      ]
        .filter(Boolean)
        .join(". "),
    })
      .then((response) => {
        if (controller.signal.aborted) return;
        aiCacheRef.current.set(selectedWheel._id, response.url);
        setAiResultUrl(response.url);
        setAiStatus("done");
        setView("after");
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setAiError(err instanceof Error ? err.message : "AI processing failed");
        setAiStatus("error");
      });
  }, [image, selectedWheel]);

  if (wheels.length === 0) return null;

  const wheelContext = selectedWheel ? `rims-${selectedWheel.model.toLowerCase().replace(/\s+/g, "-")}` : "rims";
  const whatsappHref = selectedWheel
    ? buildWhatsAppURL(
        WHATSAPP_NUMBER,
        `Hi Ultrashine Auto! I'm interested in the Velocity Forged ${selectedWheel.model} wheels for my vehicle.`,
        wheelContext,
      )
    : buildWhatsAppURL(
        WHATSAPP_NUMBER,
        "Hi Ultrashine Auto! I'm interested in Velocity Forged wheels.",
        "rims",
      );

  return (
    <section className="py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          transition={smoothTransition}
          className="mb-10 text-center sm:mb-14"
        >
          <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-brand-400">
            Visualize
          </span>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            See Them on{" "}
            <span className="text-brand-400">Your Car</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-charcoal-400">
            Upload a photo of your vehicle and preview how our Velocity Forged wheels would look — powered by AI.
          </p>
        </motion.div>

        {/* Main Content */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          transition={smoothTransition}
          className="overflow-hidden rounded-2xl border border-charcoal-800/60 bg-[#0b0f18]"
        >
          {!image ? (
            /* ─── Upload State ─── */
            <div className="flex flex-col items-center justify-center px-4 py-16 sm:py-20">
              <ImageUploader onImageLoaded={handleImageLoaded} />
              <p className="mt-4 max-w-sm text-center text-xs text-charcoal-500">
                Upload a photo of your car to see how our wheels will look on it.
              </p>
            </div>
          ) : (
            /* ─── Preview State ─── */
            <div className="flex flex-col lg:flex-row">
              {/* Left: Wheel Selector */}
              <div className="shrink-0 border-b border-charcoal-800/40 bg-[#080c14] lg:w-[280px] lg:border-b-0 lg:border-r xl:w-[320px]">
                <div className="flex items-center justify-between border-b border-charcoal-800/30 px-4 py-3">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-charcoal-500">
                    Select Wheels
                  </h3>
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-1 text-[11px] font-medium text-charcoal-500 transition-colors hover:text-white"
                  >
                    <Camera className="h-3 w-3" />
                    Change Photo
                  </button>
                </div>

                <div className="scrollbar-none flex max-h-[120px] gap-2 overflow-x-auto p-3 lg:max-h-[500px] lg:flex-col lg:overflow-y-auto">
                  {wheels.map((wheel) => {
                    const isSelected = selectedWheel?._id === wheel._id;
                    const hasCached = aiCacheRef.current.has(wheel._id);
                    return (
                      <button
                        key={wheel._id}
                        onClick={() => handleWheelSelect(wheel)}
                        className={`group flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 lg:w-full ${
                          isSelected
                            ? "bg-charcoal-800/80 ring-1 ring-brand-400/30"
                            : "bg-charcoal-800/30 hover:bg-charcoal-800/60"
                        }`}
                      >
                        {/* Wheel thumbnail */}
                        {wheel.image && (
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-charcoal-700/50">
                            <img
                              src={urlFor(wheel.image).width(120).height(120).url()}
                              alt={wheel.model}
                              className="h-full w-full object-cover"
                            />
                            {hasCached && (
                              <div className="absolute -right-0.5 -top-0.5 rounded-full bg-emerald-500 p-0.5">
                                <Check className="h-2.5 w-2.5 text-white" />
                              </div>
                            )}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className={`text-sm font-bold ${isSelected ? "text-white" : "text-charcoal-200"}`}>
                            {wheel.model}
                          </p>
                          {wheel.description && (
                            <p className="mt-0.5 truncate text-[11px] text-charcoal-500">
                              {wheel.description}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Image Preview */}
              <div className="flex min-h-[350px] flex-1 flex-col sm:min-h-[450px]">
                <div className="relative flex flex-1 items-center justify-center p-3 sm:p-5">
                  {!selectedWheel ? (
                    /* No wheel selected */
                    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-charcoal-900/40 ring-1 ring-charcoal-800/50">
                      <img src={image.originalUrl} alt="Your vehicle" className="max-h-full max-w-full object-contain" />
                      <div className="absolute inset-x-0 bottom-4 flex justify-center">
                        <span className="rounded-lg bg-[#080c14]/80 px-4 py-2 text-xs font-medium text-charcoal-400 backdrop-blur-sm">
                          Select a wheel model to preview
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* Wheel selected — show preview area */
                    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl bg-charcoal-900/40 ring-1 ring-charcoal-800/50">
                      {aiStatus === "processing" ? (
                        <div className="relative flex flex-1 items-center justify-center">
                          <img src={image.originalUrl} alt="Vehicle" className="max-h-full max-w-full object-contain opacity-25" />
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                            <div className="relative">
                              <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
                              <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 animate-pulse text-purple-400" />
                            </div>
                            <p className="text-sm font-semibold text-white">
                              Fitting {selectedWheel.model} wheels...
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
                      ) : aiStatus === "error" ? (
                        <div className="relative flex flex-1 items-center justify-center">
                          <img src={image.originalUrl} alt="Vehicle" className="max-h-full max-w-full object-contain opacity-25" />
                          <div className="absolute flex flex-col items-center gap-2 p-4 text-center">
                            <AlertCircle className="h-6 w-6 text-red-400" />
                            <p className="text-sm font-semibold text-white">Preview failed</p>
                            <p className="max-w-xs text-xs text-charcoal-500">{aiError ?? "Please try again"}</p>
                          </div>
                        </div>
                      ) : aiStatus === "done" && aiResultUrl ? (
                        /* Before/After toggle */
                        <div className="relative flex flex-1 flex-col">
                          <div className="absolute left-1/2 top-3 z-20 flex -translate-x-1/2 overflow-hidden rounded-lg border border-charcoal-700/60 bg-[#080c14]/90 p-0.5 shadow-lg backdrop-blur-md">
                            <button
                              onClick={() => setView("before")}
                              className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                                view === "before"
                                  ? "bg-charcoal-700 text-white shadow-sm"
                                  : "text-charcoal-400 hover:text-charcoal-200"
                              }`}
                            >
                              Before
                            </button>
                            <button
                              onClick={() => setView("after")}
                              className={`flex items-center gap-1 rounded-md px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                                view === "after"
                                  ? "bg-brand-500/90 text-white shadow-sm"
                                  : "text-charcoal-400 hover:text-charcoal-200"
                              }`}
                            >
                              <Sparkles className="h-3 w-3" />
                              After
                            </button>
                          </div>
                          <div className="relative flex-1">
                            <img
                              src={image.originalUrl}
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
                      ) : (
                        /* Idle — show original with generate prompt */
                        <div className="relative flex flex-1 items-center justify-center">
                          <img src={image.originalUrl} alt="Vehicle" className="max-h-full max-w-full object-contain" />
                          <div className="absolute inset-x-0 bottom-4 flex justify-center">
                            <span className="rounded-lg bg-[#080c14]/80 px-4 py-2 text-xs font-medium text-charcoal-400 backdrop-blur-sm">
                              Click &quot;Generate Preview&quot; to see {selectedWheel.model} on your car
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom bar — Generate + WhatsApp */}
                {selectedWheel && (
                  <div className="flex flex-col items-center gap-2 border-t border-charcoal-800/30 px-3 py-3 sm:flex-row sm:gap-3 sm:justify-between sm:px-4 sm:py-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      {selectedWheel.image && (
                        <img
                          src={urlFor(selectedWheel.image).width(80).height(80).url()}
                          alt={selectedWheel.model}
                          className="h-8 w-8 rounded-lg object-cover ring-1 ring-charcoal-700/50 sm:h-10 sm:w-10"
                        />
                      )}
                      <div>
                        <p className="text-xs font-bold text-white sm:text-sm">{selectedWheel.model}</p>
                        <p className="text-[10px] text-charcoal-500 sm:text-[11px]">Velocity Forged</p>
                      </div>
                    </div>

                    <div className="flex w-full items-center gap-2 sm:w-auto">
                      <button
                        onClick={handleGenerate}
                        disabled={aiStatus === "processing"}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-purple-600 px-4 py-2 text-xs font-bold text-white shadow-lg transition-all hover:from-brand-400 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-5 sm:py-2.5 sm:text-sm"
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

                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-emerald-500 sm:px-4 sm:py-2.5 sm:text-sm"
                        onClick={() => trackAction("whatsapp_click", "velocity-forged", selectedWheel?.model || "rims")}
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span className="hidden sm:inline">Enquire</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
