// ─── Vinyl Wrap Brand Catalog ────────────────────────────────────────────────
// Real wrap brand colors from 3M, Avery Dennison, Orafol, and TeckWrap.
// Used by the WrapControls panel in the vehicle preview feature.

export interface WrapBrand {
  id: string;
  name: string;
  shortName: string;
}

export interface WrapFinish {
  id: string;
  name: string;
}

export interface WrapColor {
  id: string;
  name: string;
  hex: string;
  brandId: string;
  finishId: string;
}

export const WRAP_BRANDS = [
  { id: "3m", name: "3M Wrap Film", shortName: "3M" },
  { id: "avery", name: "Avery Dennison", shortName: "Avery" },
  { id: "orafol", name: "Orafol", shortName: "Orafol" },
  { id: "teckwrap", name: "TeckWrap", shortName: "TeckWrap" },
] as const satisfies readonly WrapBrand[];

export const WRAP_FINISHES = [
  { id: "gloss", name: "Gloss" },
  { id: "satin", name: "Satin" },
  { id: "matte", name: "Matte" },
  { id: "chrome", name: "Chrome" },
  { id: "carbon-fiber", name: "Carbon Fiber" },
] as const satisfies readonly WrapFinish[];

export const WRAP_COLORS: WrapColor[] = [
  // ── 3M Gloss ──
  { id: "3m-gloss-hot-rod-red", name: "Gloss Hot Rod Red", hex: "#C41E3A", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-dragon-fire-red", name: "Gloss Dragon Fire Red", hex: "#B22222", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-burnt-orange", name: "Gloss Burnt Orange", hex: "#CC5500", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-sunflower", name: "Gloss Sunflower Yellow", hex: "#FFDA03", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-dark-blue", name: "Gloss Dark Blue", hex: "#00008B", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-midnight-blue", name: "Gloss Midnight Blue", hex: "#191970", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-cosmic-blue", name: "Gloss Cosmic Blue", hex: "#2E2D88", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-kelly-green", name: "Gloss Kelly Green", hex: "#4CBB17", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-black", name: "Gloss Black", hex: "#0A0A0A", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-white", name: "Gloss White", hex: "#F5F5F5", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-nardo-grey", name: "Gloss Nardo Grey", hex: "#8C8C8C", brandId: "3m", finishId: "gloss" },
  { id: "3m-gloss-deep-purple", name: "Gloss Deep Purple", hex: "#4A148C", brandId: "3m", finishId: "gloss" },

  // ── 3M Satin ──
  { id: "3m-satin-black", name: "Satin Black", hex: "#1A1A1A", brandId: "3m", finishId: "satin" },
  { id: "3m-satin-white", name: "Satin White", hex: "#E8E8E8", brandId: "3m", finishId: "satin" },
  { id: "3m-satin-dark-grey", name: "Satin Dark Grey", hex: "#4A4A4A", brandId: "3m", finishId: "satin" },
  { id: "3m-satin-thundercloud", name: "Satin Thundercloud", hex: "#6B7B8D", brandId: "3m", finishId: "satin" },
  { id: "3m-satin-ocean-shimmer", name: "Satin Ocean Shimmer", hex: "#1B6B93", brandId: "3m", finishId: "satin" },

  // ── 3M Matte ──
  { id: "3m-matte-black", name: "Matte Black", hex: "#1C1C1C", brandId: "3m", finishId: "matte" },
  { id: "3m-matte-white", name: "Matte White", hex: "#E5E5E5", brandId: "3m", finishId: "matte" },
  { id: "3m-matte-charcoal", name: "Matte Charcoal Metallic", hex: "#36454F", brandId: "3m", finishId: "matte" },
  { id: "3m-matte-military-green", name: "Matte Military Green", hex: "#4B5320", brandId: "3m", finishId: "matte" },
  { id: "3m-matte-riviera-blue", name: "Matte Riviera Blue", hex: "#006D6F", brandId: "3m", finishId: "matte" },
  { id: "3m-matte-red", name: "Matte Red", hex: "#8B0000", brandId: "3m", finishId: "matte" },

  // ── Avery Dennison Gloss ──
  { id: "avery-gloss-cardinal-red", name: "Gloss Cardinal Red", hex: "#C41E3A", brandId: "avery", finishId: "gloss" },
  { id: "avery-gloss-pearl-white", name: "Gloss Pearl White", hex: "#F5F5F0", brandId: "avery", finishId: "gloss" },
  { id: "avery-gloss-metallic-silver", name: "Gloss Metallic Silver", hex: "#C0C0C0", brandId: "avery", finishId: "gloss" },
  { id: "avery-gloss-black", name: "Gloss Black", hex: "#080808", brandId: "avery", finishId: "gloss" },
  { id: "avery-gloss-dark-blue", name: "Gloss Dark Blue", hex: "#003366", brandId: "avery", finishId: "gloss" },
  { id: "avery-gloss-emerald-green", name: "Gloss Emerald Green", hex: "#046307", brandId: "avery", finishId: "gloss" },
  { id: "avery-gloss-orange", name: "Gloss Orange", hex: "#FF6B00", brandId: "avery", finishId: "gloss" },
  { id: "avery-gloss-yellow", name: "Gloss Yellow", hex: "#FFD700", brandId: "avery", finishId: "gloss" },
  { id: "avery-gloss-purple", name: "Gloss Purple Metallic", hex: "#5B1A8A", brandId: "avery", finishId: "gloss" },

  // ── Avery Dennison Satin ──
  { id: "avery-satin-black", name: "Satin Black", hex: "#1A1A1A", brandId: "avery", finishId: "satin" },
  { id: "avery-satin-grey", name: "Satin Grey", hex: "#6E6E6E", brandId: "avery", finishId: "satin" },
  { id: "avery-satin-white", name: "Satin White", hex: "#E8E8E8", brandId: "avery", finishId: "satin" },
  { id: "avery-satin-khaki-green", name: "Satin Khaki Green", hex: "#6B6F3A", brandId: "avery", finishId: "satin" },

  // ── Avery Dennison Matte ──
  { id: "avery-matte-black", name: "Matte Black", hex: "#1A1A1A", brandId: "avery", finishId: "matte" },
  { id: "avery-matte-charcoal", name: "Matte Charcoal", hex: "#3C3C3C", brandId: "avery", finishId: "matte" },
  { id: "avery-matte-khaki-green", name: "Matte Khaki Green", hex: "#5A5E32", brandId: "avery", finishId: "matte" },
  { id: "avery-matte-blue", name: "Matte Blue Metallic", hex: "#1A4D7A", brandId: "avery", finishId: "matte" },

  // ── Orafol Gloss ──
  { id: "orafol-gloss-red", name: "Gloss Red", hex: "#D32F2F", brandId: "orafol", finishId: "gloss" },
  { id: "orafol-gloss-blue", name: "Gloss Blue", hex: "#1565C0", brandId: "orafol", finishId: "gloss" },
  { id: "orafol-gloss-black", name: "Gloss Black", hex: "#0A0A0A", brandId: "orafol", finishId: "gloss" },
  { id: "orafol-gloss-white", name: "Gloss White", hex: "#F0F0F0", brandId: "orafol", finishId: "gloss" },
  { id: "orafol-gloss-green", name: "Gloss Green", hex: "#2E7D32", brandId: "orafol", finishId: "gloss" },
  { id: "orafol-gloss-yellow", name: "Gloss Yellow", hex: "#FDD835", brandId: "orafol", finishId: "gloss" },
  { id: "orafol-gloss-orange", name: "Gloss Orange", hex: "#EF6C00", brandId: "orafol", finishId: "gloss" },

  // ── TeckWrap Gloss ──
  { id: "teckwrap-gloss-racing-red", name: "Gloss Racing Red", hex: "#CC0000", brandId: "teckwrap", finishId: "gloss" },
  { id: "teckwrap-gloss-midnight-blue", name: "Gloss Midnight Blue", hex: "#1A237E", brandId: "teckwrap", finishId: "gloss" },
  { id: "teckwrap-gloss-black", name: "Gloss Black", hex: "#0D0D0D", brandId: "teckwrap", finishId: "gloss" },
  { id: "teckwrap-gloss-nardo-grey", name: "Gloss Nardo Grey", hex: "#8B8B8B", brandId: "teckwrap", finishId: "gloss" },
  { id: "teckwrap-gloss-tiffany-blue", name: "Gloss Tiffany Blue", hex: "#0ABAB5", brandId: "teckwrap", finishId: "gloss" },
  { id: "teckwrap-gloss-sunset-orange", name: "Gloss Sunset Orange", hex: "#FF5722", brandId: "teckwrap", finishId: "gloss" },

  // ── TeckWrap Satin ──
  { id: "teckwrap-satin-black", name: "Satin Black", hex: "#1A1A1A", brandId: "teckwrap", finishId: "satin" },
  { id: "teckwrap-satin-grey", name: "Satin Cement Grey", hex: "#7A7A7A", brandId: "teckwrap", finishId: "satin" },
  { id: "teckwrap-satin-white", name: "Satin Pearl White", hex: "#E8E5E0", brandId: "teckwrap", finishId: "satin" },

  // ── Chrome (multi-brand) ──
  { id: "3m-chrome-silver", name: "Chrome Silver", hex: "#D4D4D4", brandId: "3m", finishId: "chrome" },
  { id: "3m-chrome-gold", name: "Chrome Gold", hex: "#DAA520", brandId: "3m", finishId: "chrome" },
  { id: "avery-chrome-silver", name: "Chrome Silver", hex: "#C8C8C8", brandId: "avery", finishId: "chrome" },
  { id: "teckwrap-chrome-rose-gold", name: "Chrome Rose Gold", hex: "#B76E79", brandId: "teckwrap", finishId: "chrome" },

  // ── Carbon Fiber ──
  { id: "3m-carbon-black", name: "Carbon Fiber Black", hex: "#1A1A1A", brandId: "3m", finishId: "carbon-fiber" },
  { id: "3m-carbon-anthracite", name: "Carbon Fiber Anthracite", hex: "#383838", brandId: "3m", finishId: "carbon-fiber" },
  { id: "avery-carbon-black", name: "Carbon Fiber Black", hex: "#1C1C1C", brandId: "avery", finishId: "carbon-fiber" },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function getColorsForBrandAndFinish(brandId: string, finishId: string): WrapColor[] {
  return WRAP_COLORS.filter((c) => c.brandId === brandId && c.finishId === finishId);
}

export function getBrandById(brandId: string): WrapBrand | undefined {
  return WRAP_BRANDS.find((b) => b.id === brandId);
}

export function getFinishById(finishId: string): WrapFinish | undefined {
  return WRAP_FINISHES.find((f) => f.id === finishId);
}
