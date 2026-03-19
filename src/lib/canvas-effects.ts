// ─── Canvas Image Processing Effects ────────────────────────────────────────
// All effects are pure functions operating on ImageData.
// Zero server cost — everything runs client-side in the browser.

export interface EffectParams {
  intensity: number; // 0–100
  color?: string; // hex color for wrap/respray
  finish?: "gloss" | "matte" | "satin" | "chrome" | "carbon-fiber";
  brand?: string;
  wrapColorName?: string;
  tintPercentage?: number; // 5, 20, 35, 50
  tintArea?: "side" | "windshield";
  blackoutZones?: string[];
}

export type EffectType =
  | "color-shift"
  | "ceramic-coating"
  | "paint-correction"
  | "vinyl-wrap"
  | "vinyl-blackout"
  | "window-tint"
  | "rims-powder-coat"
  | "ppf"
  | "bodywork-repair";

export interface ComboServiceConfig {
  service: EffectType;
  params: EffectParams;
}

// ─── Color Space Helpers ────────────────────────────────────────────────────

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return [h * 360, s, l];
}

function hueToRgb(p: number, q: number, t: number): number {
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360;
  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hueToRgb(p, q, h + 1 / 3);
    g = hueToRgb(p, q, h);
    b = hueToRgb(p, q, h - 1 / 3);
  }

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.substring(0, 2), 16),
    parseInt(clean.substring(2, 4), 16),
    parseInt(clean.substring(4, 6), 16),
  ];
}

// ─── Effect: Paint Color Change / Full Respray ──────────────────────────────
// Rotates hue of saturated, mid-brightness pixels toward targetHue.
// Preserves shadows, highlights, glass, tires (low-sat/extreme-brightness pixels).

export function applyColorShift(
  imageData: ImageData,
  targetHue: number,
  intensity: number
): ImageData {
  const data = imageData.data;
  const factor = intensity / 100;

  for (let i = 0; i < data.length; i += 4) {
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);

    // Only shift pixels with enough saturation and mid-range brightness
    // This preserves windows, tires, shadows, and background
    if (s > 0.15 && l > 0.1 && l < 0.9) {
      const newH = h + (targetHue - h) * factor;
      const newS = s + (Math.min(s * 1.1, 1) - s) * factor * 0.3;
      const [r, g, b] = hslToRgb(newH, newS, l);
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }
  }

  return imageData;
}

// ─── Effect: Ceramic Coating ────────────────────────────────────────────────
// S-curve contrast boost + highlight amplification for "wet look" gloss.

export function applyGlossEnhancement(
  imageData: ImageData,
  intensity: number
): ImageData {
  const data = imageData.data;
  const factor = intensity / 100;

  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      let val = data[i + c] / 255;

      // S-curve contrast: push darks darker, lights lighter
      const sCurve = val < 0.5
        ? 0.5 * Math.pow(2 * val, 1 + factor)
        : 1 - 0.5 * Math.pow(2 * (1 - val), 1 + factor);

      val = val + (sCurve - val) * factor;

      // Highlight amplification — push bright areas brighter (specular simulation)
      if (val > 0.7) {
        val = val + (1 - val) * factor * 0.4;
      }

      data[i + c] = Math.min(255, Math.max(0, Math.round(val * 255)));
    }

    // Slight saturation boost
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    const newS = Math.min(1, s + s * factor * 0.15);
    const [r, g, b] = hslToRgb(h, newS, l);
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }

  return imageData;
}

// ─── Effect: Paint Correction ───────────────────────────────────────────────
// Simplified unsharp mask (clarity) + saturation boost.
// Simulates the removal of swirl marks and restoration of paint clarity.

export function applyClarityEnhancement(
  imageData: ImageData,
  width: number,
  intensity: number
): ImageData {
  const data = imageData.data;
  const height = imageData.height;
  const factor = intensity / 100;

  // Create blurred copy (simple 3x3 box blur)
  const blurred = new Uint8ClampedArray(data.length);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            sum += data[((y + dy) * width + (x + dx)) * 4 + c];
          }
        }
        blurred[idx + c] = sum / 9;
      }
    }
  }

  // Unsharp mask: original + (original - blurred) * factor
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const sharpened = data[i + c] + (data[i + c] - blurred[i + c]) * factor * 1.5;
      data[i + c] = Math.min(255, Math.max(0, Math.round(sharpened)));
    }

    // Saturation boost for more vivid paint
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    const newS = Math.min(1, s + s * factor * 0.2);
    const [r, g, b] = hslToRgb(h, newS, l);
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }

  return imageData;
}

// ─── Effect: Vinyl Wrap ─────────────────────────────────────────────────────
// Color overlay on non-neutral pixels with gloss/matte/satin post-processing.

export function applyColorOverlay(
  imageData: ImageData,
  hexColor: string,
  opacity: number,
  finish: "gloss" | "matte" | "satin" = "gloss"
): ImageData {
  const data = imageData.data;
  const [tr, tg, tb] = hexToRgb(hexColor);
  const alpha = opacity / 100;

  for (let i = 0; i < data.length; i += 4) {
    const [, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);

    // Only overlay on areas that are likely car body (some saturation, mid brightness)
    if (s > 0.08 && l > 0.08 && l < 0.92) {
      // Blend original with target color
      data[i] = Math.round(data[i] + (tr - data[i]) * alpha);
      data[i + 1] = Math.round(data[i + 1] + (tg - data[i + 1]) * alpha);
      data[i + 2] = Math.round(data[i + 2] + (tb - data[i + 2]) * alpha);

      // Apply finish post-processing
      const [h2, s2, l2] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
      let newL = l2;
      let newS = s2;

      if (finish === "gloss") {
        // Boost highlights for glossy appearance
        if (l2 > 0.6) newL = Math.min(1, l2 + (1 - l2) * 0.2);
        newS = Math.min(1, s2 * 1.1);
      } else if (finish === "matte") {
        // Flatten contrast — pull extremes toward middle
        newL = 0.5 + (l2 - 0.5) * 0.7;
        newS = s2 * 0.85;
      } else {
        // Satin — between gloss and matte
        newL = 0.5 + (l2 - 0.5) * 0.85;
        newS = Math.min(1, s2 * 1.05);
      }

      const [r, g, b] = hslToRgb(h2, newS, newL);
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }
  }

  return imageData;
}

// ─── Effect: PPF (Paint Protection Film) ────────────────────────────────────
// Very subtle gloss layer — slight highlight boost + luminance lift.

export function applyProtectiveFilm(
  imageData: ImageData,
  intensity: number
): ImageData {
  const data = imageData.data;
  const factor = intensity / 100;

  for (let i = 0; i < data.length; i += 4) {
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);

    // Subtle overall luminance lift
    const newL = Math.min(1, l + l * factor * 0.08);
    // Slight highlight boost for the film sheen
    const highlightBoost = l > 0.6 ? (1 - l) * factor * 0.15 : 0;
    const finalL = Math.min(1, newL + highlightBoost);

    const [r, g, b] = hslToRgb(h, s, finalL);
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }

  return imageData;
}

// ─── Effect: Bodywork Repair ────────────────────────────────────────────────
// Simulates a cleaned-up, repaired look: slight smoothing + color/contrast boost.

export function applyFullEnhancement(imageData: ImageData, width: number): ImageData {
  const data = imageData.data;
  const height = imageData.height;

  // Light 3x3 box blur for surface smoothing
  const smoothed = new Uint8ClampedArray(data.length);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            sum += data[((y + dy) * width + (x + dx)) * 4 + c];
          }
        }
        smoothed[idx + c] = sum / 9;
      }
      smoothed[idx + 3] = data[idx + 3]; // preserve alpha
    }
  }

  // Blend 30% smoothed + 70% original, then boost contrast/saturation
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      data[i + c] = Math.round(data[i + c] * 0.7 + smoothed[i + c] * 0.3);
    }

    // Contrast + saturation boost
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    const newS = Math.min(1, s * 1.15);
    const newL = 0.5 + (l - 0.5) * 1.1; // mild contrast
    const [r, g, b] = hslToRgb(h, newS, Math.min(1, Math.max(0, newL)));
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }

  return imageData;
}

// ─── Effect: Window Tint ─────────────────────────────────────────────────────
// Darkens high-brightness, low-saturation areas (glass detection heuristic).
// The tintPercentage controls darkness: 5% = very dark (limo), 50% = light tint.

export function applyWindowTint(
  imageData: ImageData,
  tintPercentage: number
): ImageData {
  const data = imageData.data;
  // Lower percentage = darker tint. Convert to a darkness factor.
  // 5% VLT = very dark (multiply by 0.15), 50% VLT = light (multiply by 0.65)
  const darknessFactor = 0.1 + (tintPercentage / 100) * 0.8;

  for (let i = 0; i < data.length; i += 4) {
    const [, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);

    // Glass detection heuristic: low saturation + high brightness
    // Car windows tend to be desaturated and relatively bright (reflective)
    const isGlass = s < 0.25 && l > 0.25 && l < 0.95;

    if (isGlass) {
      data[i] = Math.round(data[i] * darknessFactor);
      data[i + 1] = Math.round(data[i + 1] * darknessFactor);
      data[i + 2] = Math.round(data[i + 2] * darknessFactor);
    }
  }

  return imageData;
}

// ─── Dispatcher ─────────────────────────────────────────────────────────────

export function processImage(
  ctx: CanvasRenderingContext2D,
  originalData: ImageData,
  effectType: EffectType,
  params: EffectParams
): ImageData {
  // Clone the original data so we don't mutate it
  const clone = new ImageData(
    new Uint8ClampedArray(originalData.data),
    originalData.width,
    originalData.height
  );

  const { intensity, color, finish, tintPercentage } = params;
  const width = clone.width;

  switch (effectType) {
    case "color-shift": {
      const [tr, tg, tb] = hexToRgb(color ?? "#E74C3C");
      const [targetHue] = rgbToHsl(tr, tg, tb);
      return applyColorShift(clone, targetHue, intensity);
    }
    case "ceramic-coating":
      return applyGlossEnhancement(clone, intensity);
    case "paint-correction":
      return applyClarityEnhancement(clone, width, intensity);
    case "vinyl-wrap": {
      // Map chrome/carbon-fiber to closest canvas finish (AI handles these properly)
      const canvasFinish: "gloss" | "matte" | "satin" =
        finish === "chrome" ? "gloss" : finish === "carbon-fiber" ? "matte" : (finish ?? "gloss");
      return applyColorOverlay(clone, color ?? "#1A1A2E", intensity, canvasFinish);
    }
    case "window-tint":
      return applyWindowTint(clone, tintPercentage ?? 35);
    case "ppf":
      return applyProtectiveFilm(clone, intensity);
    case "bodywork-repair":
      return applyFullEnhancement(clone, width);
    default:
      return clone;
  }
}

// ─── Image Loading Helper ───────────────────────────────────────────────────

const MAX_WIDTH = 1200;

export function loadAndResizeImage(
  file: File
): Promise<{ url: string; imageData: ImageData; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;

        // Cap resolution for performance
        if (w > MAX_WIDTH) {
          h = Math.round((h / w) * MAX_WIDTH);
          w = MAX_WIDTH;
        }

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas context unavailable"));

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        resolve({ url: reader.result as string, imageData, width: w, height: h });
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}
