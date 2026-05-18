// ─── Vehicle Preview Service Layer ──────────────────────────────────────────
// All 9 services are AI-powered via Google Gemini.
// Provides the API call wrapper and image preprocessing.

import type { EffectType, ComboServiceConfig } from "./canvas-effects";

export interface AIPreviewRequest {
  image: string; // base64 data URI
  service: EffectType;
  color?: string;
  finish?: string;
  brand?: string;
  wrapColorName?: string;
  blackoutZones?: string[];
  tintPercentage?: number;
  tintArea?: string;
  wheelModel?: string;
  wheelDescription?: string;
  wheelImageBase64?: string;
  wheelSize?: number; // diameter in inches (e.g. 19, 20, 21, 22)
}

export interface AIPreviewResponse {
  url: string;
}

export interface AIPreviewError {
  error: string;
}

/**
 * Send an image to our API route for AI processing via Google Gemini.
 * Returns the result image URL (base64 data URI).
 *
 * Retries on 429 (rate-limit) and 5xx (server error) with exponential backoff.
 * Aborts after REQUEST_TIMEOUT_MS to prevent indefinite hangs.
 */
const CLIENT_MAX_RETRIES = 2;
const REQUEST_TIMEOUT_MS = 60_000; // 60 s — Gemini image edits can take 20-40 s

function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

async function safeJsonParse<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    throw new Error(`Server returned non-JSON response (${response.status})`);
  }
}

export async function requestAIPreview(
  params: AIPreviewRequest
): Promise<AIPreviewResponse> {
  for (let attempt = 0; attempt <= CLIENT_MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch("/api/vehicle-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
        signal: controller.signal,
      });

      if (isRetryableStatus(response.status) && attempt < CLIENT_MAX_RETRIES) {
        const retryAfter =
          response.status === 429
            ? parseInt(response.headers.get("retry-after") ?? "8", 10)
            : Math.min(2 ** attempt * 2, 8); // exponential backoff for 5xx, cap at 8 s
        await new Promise((r) => setTimeout(r, retryAfter * 1000));
        continue;
      }

      if (!response.ok) {
        const data = await safeJsonParse<AIPreviewError>(response);
        throw new Error(data.error ?? `Server error: ${response.status}`);
      }

      return await safeJsonParse<AIPreviewResponse>(response);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new Error("Request timed out — the AI service took too long. Please try again.");
      }
      // On last attempt, surface the error
      if (attempt >= CLIENT_MAX_RETRIES) throw err;
      // Otherwise retry after backoff
      await new Promise((r) => setTimeout(r, Math.min(2 ** attempt * 2, 8) * 1000));
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new Error("AI service is busy — please try again in a moment.");
}

// ─── Combo Preview ──────────────────────────────────────────────────────────

export interface AIComboPreviewRequest {
  image: string; // base64 data URI
  services: Array<{
    service: EffectType;
    color?: string;
    finish?: string;
    brand?: string;
    wrapColorName?: string;
    blackoutZones?: string[];
    tintPercentage?: number;
    tintArea?: string;
  }>;
}

/**
 * Send an image with multiple service configs for a combined AI preview.
 */
export async function requestComboPreview(
  params: AIComboPreviewRequest
): Promise<AIPreviewResponse> {
  for (let attempt = 0; attempt <= CLIENT_MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch("/api/vehicle-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
        signal: controller.signal,
      });

      if (isRetryableStatus(response.status) && attempt < CLIENT_MAX_RETRIES) {
        const retryAfter =
          response.status === 429
            ? parseInt(response.headers.get("retry-after") ?? "8", 10)
            : Math.min(2 ** attempt * 2, 8);
        await new Promise((r) => setTimeout(r, retryAfter * 1000));
        continue;
      }

      if (!response.ok) {
        const data = await safeJsonParse<AIPreviewError>(response);
        throw new Error(data.error ?? `Server error: ${response.status}`);
      }

      return await safeJsonParse<AIPreviewResponse>(response);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new Error("Request timed out — the AI service took too long. Please try again.");
      }
      if (attempt >= CLIENT_MAX_RETRIES) throw err;
      await new Promise((r) => setTimeout(r, Math.min(2 ** attempt * 2, 8) * 1000));
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new Error("AI service is busy — please try again in a moment.");
}

/**
 * Convert a canvas/image to a base64 data URI for sending to the API.
 * Resizes to max 1024px on the longest side for optimal AI processing.
 */
const AI_MAX_SIZE = 1024;

export function imageToBase64(
  source: HTMLCanvasElement | HTMLImageElement
): string {
  let width: number;
  let height: number;

  if (source instanceof HTMLCanvasElement) {
    width = source.width;
    height = source.height;
  } else {
    width = source.naturalWidth;
    height = source.naturalHeight;
  }

  // Downscale for faster AI processing
  if (width > AI_MAX_SIZE || height > AI_MAX_SIZE) {
    const scale = AI_MAX_SIZE / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  ctx.drawImage(source, 0, 0, width, height);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.85);

  // Cleanup: release canvas memory
  canvas.width = 0;
  canvas.height = 0;

  return dataUrl;
}
