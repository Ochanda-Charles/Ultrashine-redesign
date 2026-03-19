// ─── Powder Coat Color Options for Rims ──────────────────────────────────────

export interface PowderCoatColor {
  id: string;
  name: string;
  hex: string;
}

export const POWDER_COAT_COLORS: PowderCoatColor[] = [
  { id: "pc-gloss-black", name: "Gloss Black", hex: "#0A0A0A" },
  { id: "pc-satin-black", name: "Satin Black", hex: "#1F1F1F" },
  { id: "pc-gunmetal", name: "Gunmetal", hex: "#53565A" },
  { id: "pc-bronze", name: "Bronze", hex: "#8B6914" },
  { id: "pc-gold", name: "Gold", hex: "#CFB53B" },
  { id: "pc-silver", name: "Silver", hex: "#B8B8B8" },
  { id: "pc-anthracite", name: "Anthracite", hex: "#383838" },
  { id: "pc-red", name: "Racing Red", hex: "#CC0000" },
  { id: "pc-blue", name: "Anodized Blue", hex: "#1565C0" },
  { id: "pc-white", name: "Gloss White", hex: "#EBEBEB" },
  { id: "pc-copper", name: "Copper", hex: "#B87333" },
  { id: "pc-matte-grey", name: "Matte Grey", hex: "#6B6B6B" },
];
