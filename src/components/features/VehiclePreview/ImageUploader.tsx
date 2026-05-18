"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, ImageIcon } from "lucide-react";
import { loadAndResizeImage } from "@/lib/canvas-effects";
import { fadeIn, scaleIn, smoothTransition } from "@/lib/animations";

interface ImageUploaderProps {
  onImageLoaded: (data: {
    originalUrl: string;
    imageData: ImageData;
    width: number;
    height: number;
  }) => void;
}

// Build a downscaled JPEG thumbnail of the resized ImageData for the
// content-validation API. The classifier doesn't need full resolution —
// 512px is plenty to identify "vehicle vs not" and keeps the round-trip fast.
function buildValidationThumbnail(
  imageData: ImageData,
  maxSize = 512,
): string | null {
  const { width: w, height: h } = imageData;
  const scale = Math.min(maxSize / Math.max(w, h), 1);
  const tw = Math.max(1, Math.round(w * scale));
  const th = Math.max(1, Math.round(h * scale));

  const src = document.createElement("canvas");
  src.width = w;
  src.height = h;
  const srcCtx = src.getContext("2d");
  if (!srcCtx) return null;
  srcCtx.putImageData(imageData, 0, 0);

  const dst = document.createElement("canvas");
  dst.width = tw;
  dst.height = th;
  const dstCtx = dst.getContext("2d");
  if (!dstCtx) return null;
  dstCtx.drawImage(src, 0, 0, tw, th);

  const dataUrl = dst.toDataURL("image/jpeg", 0.75);

  // Cleanup canvas memory
  src.width = 0;
  src.height = 0;
  dst.width = 0;
  dst.height = 0;

  return dataUrl;
}

interface ValidationResponse {
  valid?: boolean;
  reason?: string;
  error?: string;
}

async function validateImageContent(
  imageDataUri: string,
): Promise<ValidationResponse> {
  // 15s cap — classifier is fast (~1-2s typical); if it hangs we'd rather
  // fail open than block the user indefinitely.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch("/api/vehicle-preview/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: imageDataUri }),
      signal: controller.signal,
    });

    if (res.status === 429) {
      // Don't block on rate-limit — degrade to no-validation
      return { valid: true };
    }
    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as ValidationResponse;
      return { valid: false, reason: errBody.error ?? "Validation failed" };
    }
    return (await res.json()) as ValidationResponse;
  } catch {
    // Network / timeout — fail open
    return { valid: true };
  } finally {
    clearTimeout(timeout);
  }
}

export function ImageUploader({ onImageLoaded }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("Processing image...");
  const [error, setError] = useState<string | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        setError("Please upload an image file (JPG, PNG, etc.)");
        return;
      }

      // 15MB limit
      if (file.size > 15 * 1024 * 1024) {
        setError("Image is too large. Please use an image under 15MB.");
        return;
      }

      setError(null);
      setIsLoading(true);
      setLoadingLabel("Processing image...");

      try {
        const result = await loadAndResizeImage(file);

        // Content validation — runs server-side via Gemini classifier.
        setLoadingLabel("Checking image...");
        const thumb = buildValidationThumbnail(result.imageData);
        if (thumb) {
          const validation = await validateImageContent(thumb);
          if (validation.valid === false) {
            setError(
              validation.reason
                ? `Can't use this image: ${validation.reason}. Try a clear photo of a single vehicle.`
                : "This image doesn't look like a vehicle photo. Please upload a clear photo of a single car or vehicle.",
            );
            return;
          }
        }

        onImageLoaded({
          originalUrl: result.url,
          imageData: result.imageData,
          width: result.width,
          height: result.height,
        });
      } catch {
        setError("Failed to load image. Please try another file.");
      } finally {
        setIsLoading(false);
      }
    },
    [onImageLoaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <motion.div
      variants={scaleIn}
      initial="hidden"
      animate="visible"
      transition={smoothTransition}
      className="flex w-full max-w-lg flex-col items-center gap-6 px-4"
    >
      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => galleryInputRef.current?.click()}
        className={`relative flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-6 transition-all duration-300 sm:gap-4 sm:p-10 md:p-14 ${
          isDragging
            ? "border-brand-400 bg-brand-400/10 shadow-lg shadow-brand-400/10"
            : "border-charcoal-600 bg-charcoal-800/50 hover:border-charcoal-400 hover:bg-charcoal-800/80"
        }`}
      >
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="flex flex-col items-center gap-3"
            >
              <div className="h-12 w-12 animate-spin rounded-full border-3 border-charcoal-600 border-t-brand-400" />
              <p className="text-sm text-charcoal-300">{loadingLabel}</p>
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="flex flex-col items-center gap-3"
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    cameraInputRef.current?.click();
                  }}
                  className="rounded-xl bg-charcoal-700/80 p-3 transition-colors hover:bg-charcoal-600/80 active:bg-charcoal-500/80"
                  aria-label="Take a photo"
                >
                  <Camera className="h-6 w-6 text-brand-400" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    galleryInputRef.current?.click();
                  }}
                  className="rounded-xl bg-charcoal-700/80 p-3 transition-colors hover:bg-charcoal-600/80 active:bg-charcoal-500/80"
                  aria-label="Choose from gallery"
                >
                  <ImageIcon className="h-6 w-6 text-brand-400" />
                </button>
              </div>

              <div className="text-center">
                <p className="text-sm font-semibold text-white sm:text-base">
                  Drop your vehicle photo here
                </p>
                <p className="mt-1 text-xs text-charcoal-400 sm:text-sm">
                  or tap to take a photo or choose from gallery
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Camera input — opens camera on mobile */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleChange}
          className="hidden"
        />
        {/* Gallery input — opens photo library / file picker on mobile */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="hidden"
        />
      </div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.p
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="text-sm text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
