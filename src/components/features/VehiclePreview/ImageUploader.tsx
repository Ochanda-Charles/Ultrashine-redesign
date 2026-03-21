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

export function ImageUploader({ onImageLoaded }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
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

      try {
        const result = await loadAndResizeImage(file);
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
              <p className="text-sm text-charcoal-300">Processing image...</p>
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
