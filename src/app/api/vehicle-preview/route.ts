import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { ipLimiter, globalLimiter } from "@/lib/rate-limit";

// ─── Google Gemini Vehicle Preview API ──────────────────────────────────────
// Single-step pipeline: send car image + instruction → receive edited image.
// Uses the unified @google/genai SDK (the old @google/generative-ai SDK
// reached EOL on 2025-11-30).

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_API_KEY ?? "" });

// ─── Model Tier Configuration ────────────────────────────────────────────────
// Standard: GA, ~3s per image, $0.039/img, fixed 1024px output. Strong on
//           single-image edits (paint, wraps, tint, blackouts).
// Premium:  Preview, ~$0.067/img. Explicitly designed for multi-image
//           reference tasks — Google docs cite "up to 10 objects with
//           high-fidelity," which is exactly what rim-swap needs (reference
//           wheel + car). Standard model returns the unedited car for this
//           case, hence the routing exception.
//
// thinkingLevel "minimal" keeps the premium path fast — "high" can add
// 30-50% latency without quality gains on these prompts.

const STANDARD_MODEL = "gemini-2.5-flash-image";
const PREMIUM_MODEL = "gemini-3.1-flash-image-preview";

const PREMIUM_SERVICES = new Set<string>([
  "rim-swap", // multi-image reference; standard model under-performs here
]);

// ─── Color Name Mapping ──────────────────────────────────────────────────────
// Each named color carries a `kind` so the Gemini prompt can ask for the right
// finish character (solid paint vs metallic flake vs pearl shimmer).

type PaintKind = "solid" | "metallic" | "pearl";

interface ColorInfo {
  name: string;
  kind: PaintKind;
}

const COLOR_INFO: Record<string, ColorInfo> = {
  "#E74C3C": { name: "Racing Red", kind: "solid" },
  "#1A237E": { name: "Midnight Blue", kind: "metallic" },
  "#F5F5F0": { name: "Pearl White", kind: "pearl" },
  "#004225": { name: "British Racing Green", kind: "solid" },
  "#8C8C8C": { name: "Nardo Grey", kind: "solid" },
  "#FF6B35": { name: "Sunset Orange", kind: "metallic" },
  "#4A148C": { name: "Deep Purple", kind: "metallic" },
  "#1A1A1A": { name: "Frozen Black", kind: "metallic" },
  "#00BCD4": { name: "Miami Blue", kind: "solid" },
  "#FFD600": { name: "Solar Yellow", kind: "solid" },
  "#C0C0C0": { name: "Silver Metallic", kind: "metallic" },
  "#800020": { name: "Burgundy", kind: "metallic" },
  "#2F4F4F": { name: "Dark Slate", kind: "metallic" },
  "#DAA520": { name: "Goldenrod", kind: "metallic" },
  "#FF1493": { name: "Hot Pink", kind: "solid" },
  "#228B22": { name: "Forest Green", kind: "solid" },
  "#4169E1": { name: "Royal Blue", kind: "metallic" },
  "#D2691E": { name: "Copper Metallic", kind: "metallic" },
  "#808000": { name: "Olive", kind: "solid" },
  "#FF4500": { name: "Orange Red", kind: "solid" },
};

// Nearest-named-color resolver — turns custom hex picks into named anchors
// the model can actually reason about. Gemini reads "#3A4F7E" as raw text.
function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function findNearestNamedColor(hex: string): ColorInfo | undefined {
  const target = hexToRgb(hex);
  if (!target) return undefined;
  let best: { info: ColorInfo; distance: number } | undefined;
  for (const [namedHex, info] of Object.entries(COLOR_INFO)) {
    const rgb = hexToRgb(namedHex);
    if (!rgb) continue;
    const dist = Math.sqrt(
      (target[0] - rgb[0]) ** 2 +
        (target[1] - rgb[1]) ** 2 +
        (target[2] - rgb[2]) ** 2,
    );
    if (!best || dist < best.distance) best = { info, distance: dist };
  }
  return best?.info;
}

function resolveColor(hex?: string): ColorInfo | undefined {
  if (!hex) return undefined;
  const upper = hex.toUpperCase();
  if (COLOR_INFO[upper]) return COLOR_INFO[upper];
  const nearest = findNearestNamedColor(upper);
  if (!nearest) return undefined;
  // Custom colors: we know the nearest name but can't infer paint kind
  // reliably — default to solid so the model doesn't add fake flake.
  return { name: `approximately ${nearest.name}`, kind: "solid" };
}

function paintKindClause(kind: PaintKind): string {
  switch (kind) {
    case "metallic":
      return "metallic finish with fine flake catching the light";
    case "pearl":
      return "pearlescent finish with subtle multi-tone shimmer";
    case "solid":
    default:
      return "solid finish";
  }
}

// ─── Universal Preservation Clause ──────────────────────────────────────────
// Appended to EVERY service prompt to fight background/lighting drift and
// "AI helpfulness" — Gemini's habit of also cleaning tires, removing dirt,
// or shifting time-of-day when only one specific change was requested.

const PRESERVATION_CLAUSE = `

CRITICAL PRESERVATION RULES — non-negotiable:
- The output must be pixel-identical to the input except for the explicit change above.
- Do NOT adjust the lighting, time of day, color temperature, exposure, or atmosphere.
- Do NOT modify the background, ground, sky, or any element behind/around the car.
- Do NOT clean dirt, road grime, water spots, brake dust, or wash the vehicle.
- Do NOT change the camera angle, perspective, framing, or zoom level.
- Do NOT alter, replace, "improve", or beautify any element that wasn't part of the requested change.
- If you cannot make the requested change without modifying other elements, return the original image unchanged.`;

// ─── Blackout Zone Descriptions ─────────────────────────────────────────────

const BLACKOUT_ZONE_LABELS: Record<string, string> = {
  "front-grille": "front grille and grille chrome trim",
  "window-trim": "window trim and window chrome surrounds",
  "chrome-bumper": "bumper chrome trim and chrome accents",
  "trunk-chrome": "trunk chrome trim, rear diffuser chrome, and rear badge surround",
  "side-mirrors": "side mirrors and wing mirrors",
};

// ─── Input Sanitisation ─────────────────────────────────────────────────────

/** Strip control characters and cap length to prevent prompt injection. */
function sanitizeInput(input: string, maxLen = 200): string {
  return input
    .replace(/[<>{}[\]\\]/g, "")   // strip structural/control chars
    .replace(/[\n\r\t]/g, " ")     // flatten whitespace
    .substring(0, maxLen)
    .trim();
}

const VALID_FINISHES = ["gloss", "matte", "satin"] as const;
const VALID_TINT_AREAS = ["windshield", "side"] as const;

// ─── Image Validation ──────────────────────────────────────────────────────

const MAX_IMAGE_BYTES = 10_000_000; // ~10 MB base64 string length
const ALLOWED_IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"];

function validateImageDataUri(dataUri: string): string | null {
  if (dataUri.length > MAX_IMAGE_BYTES) {
    return "Image too large (max ~7.5 MB).";
  }
  const mimeMatch = dataUri.match(/^data:(image\/\w+);base64,/);
  if (!mimeMatch || !ALLOWED_IMAGE_MIMES.includes(mimeMatch[1])) {
    return "Invalid image format. Accepted: JPEG, PNG, WebP.";
  }
  return null; // valid
}

// ─── Prompt Builder ─────────────────────────────────────────────────────────

// ─── Wheel Size Guidance ────────────────────────────────────────────────────
// Translate a numeric diameter into prompt language the model can act on.
// The tire profile and stance descriptors are what make different sizes
// visually distinguishable in the generated output.

function describeWheelSize(size: number): string {
  if (size <= 17) {
    return `${size}-inch diameter rims with a tall, comfortable tire sidewall (standard profile, classic OEM-like stance). Keep the wheel arch gap natural — do not lower the car.`;
  }
  if (size <= 19) {
    return `${size}-inch diameter rims with a moderate tire sidewall (balanced sport profile). The wheels should look proportionate to the body and sit cleanly inside the wheel arches.`;
  }
  if (size <= 20) {
    return `${size}-inch diameter rims with a sport tire sidewall (medium-low profile). The rim should clearly dominate the visible tire height with a confident, sporty stance.`;
  }
  if (size <= 21) {
    return `${size}-inch diameter rims with a low-profile, stretched-look tire. The rim should be the dominant visual element — the tire sidewall should look slim. Fit aggressively into the wheel arches with a planted stance.`;
  }
  // 22 and up
  return `${size}-inch diameter rims with an ultra-low-profile (almost stretched) tire — the sidewall should look as thin as physically realistic. Fill the wheel arches completely for maximum visual impact and a flush, aggressive stance.`;
}

// Wrap-finish texture descriptors — these matter more than the brand name,
// because Gemini doesn't know what 3M / Avery / Hexis SKUs actually look like.
function wrapFinishTexture(finish: string): string {
  switch (finish) {
    case "matte":
      return "completely flat, no reflection, with an almost chalky non-reflective texture";
    case "satin":
      return "silky low-glare luster with a soft pearlescent sheen and subtle reflections";
    case "gloss":
    default:
      return "glass-like high-gloss surface with sharp mirror reflections and crisp highlights";
  }
}

function buildPrompt(
  service: string,
  color?: string,
  colorInfo?: ColorInfo,
  finish?: string,
  brand?: string,
  wrapColorName?: string,
  blackoutZones?: string[],
  tintPercentage?: number,
  tintArea?: string,
  wheelModel?: string,
  wheelDescription?: string,
  wheelSize?: number
): string {
  let main: string;
  const colorName = colorInfo?.name ?? color ?? "red";

  switch (service) {
    case "color-shift": {
      const finishClause = colorInfo
        ? ` Apply it as a ${paintKindClause(colorInfo.kind)}.`
        : "";
      main = `Change ONLY the car's body paint color to ${colorName}.${finishClause} The paint should look like factory automotive paint with realistic reflections and panel highlights. Do not change the car model, shape, angle, wheels, windows, lights, or anything else.`;
      break;
    }

    case "vinyl-wrap": {
      const wrapName = wrapColorName ?? colorInfo?.name ?? color ?? "dark blue";
      const safeFinish = finish ?? "gloss";
      // brand intentionally NOT included in the prompt — Gemini doesn't know
      // 3M / Avery / Hexis SKUs; brand stays in metadata only.
      main = `Apply a ${safeFinish} ${wrapName} vinyl wrap to ONLY the car body panels (hood, fenders, doors, bumpers, trunk, roof). The wrap surface should have a ${wrapFinishTexture(safeFinish)} — this finish character is the most important detail. Do not change wheels, windows, lights, trim, or surroundings.`;
      break;
    }

    case "rims-powder-coat":
      main = `Change ONLY the wheel rims and alloy wheels to a ${colorName} powder coat finish. Even, smooth, professionally coated. Preserve the EXACT existing spoke design, count, and shape — do not redesign the wheel. Do not change the tire color, tire sidewall, brake calipers, body paint, or anything else.`;
      break;

    case "vinyl-blackout": {
      const zones = (blackoutZones ?? [])
        .map((z) => BLACKOUT_ZONE_LABELS[z] ?? z)
        .join(", ");
      main = `Apply a professional gloss black chrome-delete treatment to the following areas: ${zones || "all chrome trim"}. ONLY modify trim in those areas that is currently chrome, polished metal, or bright silver. If a targeted area is already body-colored, matte black, or non-chrome on this specific car, leave it unchanged — do not invent or fabricate chrome where none exists. Do not change body paint, windows, wheels, or any other element.`;
      break;
    }

    case "window-tint": {
      const pct = tintPercentage ?? 35;
      // Empirically-stronger anchoring so 5/20/35/50 produce distinguishable output.
      const darknessClause =
        pct <= 5
          ? "near-opaque limo tint — windows look almost completely black, you cannot see inside at all"
          : pct <= 20
            ? "very dark tint — the silhouette of seats/headrests is just barely visible through the glass"
            : pct <= 35
              ? "medium tint — clearly tinted but the interior outline is still visible"
              : "light tint — windows look subtly shaded, interior remains clearly visible";
      const area =
        tintArea === "windshield"
          ? "ONLY the windshield"
          : "ONLY the side windows and the rear window (NOT the windshield)";
      main = `Apply ${pct}% professional ceramic window film to ${area} of this car. Visual result: ${darknessClause}. The tint should be even, with a subtle reflective quality. Do not modify the body paint, wheels, headlights, or any non-window element.`;
      break;
    }

    case "ceramic-coating":
      main = `Apply a SUBTLE professional ceramic coating to this car's paint. The change should be modest and realistic — slightly deeper gloss, slightly richer color depth, slightly sharper reflections on the body panels. Do NOT add water droplets, do NOT add lens-flare highlights, do NOT oversaturate the color, do NOT make it look "wet". Treat this as a subtle 10-20% enhancement to gloss and reflection clarity ONLY on the painted body panels. Do not touch wheels, windows, tires, trim, or background.`;
      break;

    case "paint-correction":
      main = `Show this car after professional paint correction. ONLY if you can identify actual swirl marks, light scratches, water spots, or oxidation on the paint, remove them. Do NOT invent imperfections that aren't visible. Do NOT smooth away panel lines, character lines, badges, or factory details. Do NOT change the paint color or finish character. If no imperfections are visible in the photo, return the image unchanged.`;
      break;

    case "ppf":
      main = `Show this car with paint protection film (PPF / clear bra) applied to the front bumper, hood, fenders, and side mirrors. PPF is meant to be NEARLY INVISIBLE — the change should be extremely subtle. Add only the faintest hint of additional gloss on the protected panels. Do NOT add visible edge lines, do NOT add visible orange-peel texture, do NOT make the film look thick or plasticky. If the result looks indistinguishable from the original, that's correct — PPF is supposed to look that way.`;
      break;

    case "bodywork-repair":
      main = `Identify visible dents, scratches, paint chips, scuffs, or body damage on this car. If such damage is clearly visible, repair ONLY those specific areas — restore them to factory condition. Do NOT modify panels that are already undamaged. Do NOT smooth away factory character lines, panel gaps, or design features. Do NOT change the paint color, wheels, or any other element. If you cannot identify any clear damage in the image, return the image unchanged.`;
      break;

    case "rim-swap": {
      const sizeClause = wheelSize ? ` ${describeWheelSize(wheelSize)}` : "";
      const tireClause = wheelSize
        ? ` The tire's overall diameter (rim + sidewall combined) should stay close to the car's original overall wheel diameter so ride height looks natural — only the rim-to-sidewall ratio changes.`
        : "";
      const sizePrefix = wheelSize ? `${wheelSize}-inch ` : "";
      const designNotes = wheelDescription
        ? ` Design notes: ${wheelDescription}.`
        : "";
      main = `You are given TWO images.

IMAGE ONE is a product/catalog photo of a wheel design. IGNORE the watermark text, brand logo, mounting hardware, background, and ambient lighting in this image. ONLY copy these visual properties from it:
  - Exact spoke count
  - Exact spoke shape, branching, and curvature pattern
  - Exact finish character (gloss/matte/chrome/smoked/two-tone)
  - Hub and center cap design
  - Lip and barrel profile

IMAGE TWO is the car to edit.

Task: Replace ONLY the wheels/rims on the car in image two with ${sizePrefix}${wheelModel ?? "premium forged"} wheels that MATCH the design from image one as precisely as possible.${designNotes}

Do NOT invent or substitute a different wheel design. If image one is unclear from this angle, faithfully approximate it rather than choosing a different aesthetic. The spoke count and branching pattern in your output must match image one — if the reference has 5 split-Y spokes, the output has 5 split-Y spokes (not 10 thin straight spokes).${sizeClause}${tireClause}

Fit the wheels with realistic shadows, reflections, and depth. Do not change the car body, paint color, brake calipers, ride height, or background.`;
      break;
    }

    default:
      main = `Enhance this car photo to look more professional and polished. Keep all details the same.`;
  }

  // Rim-swap intentionally overrides PRESERVATION_CLAUSE's "return original
  // unchanged" escape hatch. The whole point of this service is wheel
  // replacement — if we let the model bail out, it routinely returns the
  // unedited car photo when the reference is hard to read.
  if (service === "rim-swap") {
    return (
      main +
      `

MANDATORY OUTPUT REQUIREMENT — non-negotiable:
- You MUST visibly replace the wheels in the output. Returning the original car photo unchanged is NOT acceptable.
- If the reference wheel design is partially obscured, ambiguous, or hard to read, approximate it faithfully — do not skip the replacement.
- Preserve the car body, paint, calipers, ride height, lighting, and background exactly as they appear in image two. Only the wheels change.
- Do NOT adjust time of day, color temperature, or clean dirt/grime — leave everything except the wheels pixel-identical.`
    );
  }

  return main + PRESERVATION_CLAUSE;
}

// ─── Gemini Image Edit ──────────────────────────────────────────────────────

async function editImageWithGemini(
  imageBase64: string,
  prompt: string,
  referenceImageBase64?: string,
  modelId: string = STANDARD_MODEL,
): Promise<string> {
  // Strip data URI prefix to get raw base64
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
  const mimeType =
    imageBase64.match(/^data:(image\/\w+);/)?.[1] ?? "image/jpeg";

  // Build content parts — reference image first (if provided), then car image, then prompt
  const contentParts: Array<
    | { inlineData: { mimeType: string; data: string } }
    | { text: string }
  > = [];

  if (referenceImageBase64) {
    const refData = referenceImageBase64.replace(
      /^data:image\/\w+;base64,/,
      "",
    );
    const refMime =
      referenceImageBase64.match(/^data:(image\/\w+);/)?.[1] ?? "image/jpeg";
    contentParts.push({ inlineData: { mimeType: refMime, data: refData } });
  }

  contentParts.push({ inlineData: { mimeType, data: base64Data } });
  contentParts.push({ text: prompt });

  // Build config. Premium model adds thinkingLevel: "minimal" — Gemini 3 image
  // models support a thinking step that, when high, can add 30-50% latency.
  // Forcing minimal keeps consumer-facing generation snappy without changing cost.
  //
  // We intentionally do NOT force MEDIA_RESOLUTION_MEDIUM here: rim-swap needs
  // the model to read fine spoke detail off the reference photo, and
  // downsampling that on the way in caused visible quality regressions. Let
  // Gemini pick its default resolution.
  const isPremium = modelId === PREMIUM_MODEL;
  const config: Record<string, unknown> = {
    responseModalities: ["TEXT", "IMAGE"],
  };
  if (isPremium) {
    config.thinkingConfig = { thinkingLevel: "minimal" };
  }

  const response = await ai.models.generateContent({
    model: modelId,
    contents: contentParts,
    config,
  });

  const parts = response.candidates?.[0]?.content?.parts;
  if (!parts) {
    throw new Error("Gemini returned no content");
  }

  for (const part of parts) {
    if (part.inlineData?.data) {
      const responseMime = part.inlineData.mimeType ?? "image/png";
      return `data:${responseMime};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Gemini did not return an image in the response");
}

// ─── Service Zone Conflict Map ──────────────────────────────────────────────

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

function findZoneConflicts(services: string[]): string[] {
  const seen = new Map<string, string>();
  const conflicts: string[] = [];
  for (const s of services) {
    const zone = SERVICE_ZONES[s];
    if (!zone) continue;
    const existing = seen.get(zone);
    if (existing) {
      conflicts.push(`"${existing}" and "${s}" both target ${zone}`);
    } else {
      seen.set(zone, s);
    }
  }
  return conflicts;
}

// ─── Combo Prompt Builder ───────────────────────────────────────────────────

interface ComboServiceInput {
  service: string;
  color?: string;
  finish?: string;
  brand?: string;
  wrapColorName?: string;
  blackoutZones?: string[];
  tintPercentage?: number;
  tintArea?: string;
}

function buildComboPrompt(services: ComboServiceInput[]): string {
  const preamble = `Apply ALL of the following modifications to this car simultaneously. Each modification targets a different area of the vehicle. Keep the background, car model, shape, and angle EXACTLY the same.\n\n`;

  const instructions = services
    .map((s, i) => {
      const colorInfo =
        resolveColor(s.color) ??
        (s.wrapColorName
          ? { name: s.wrapColorName, kind: "solid" as PaintKind }
          : undefined);
      const prompt = buildPrompt(
        s.service,
        s.color,
        colorInfo,
        s.finish,
        s.brand,
        s.wrapColorName,
        s.blackoutZones,
        s.tintPercentage,
        s.tintArea
      );
      return `${i + 1}. ${prompt}`;
    })
    .join("\n\n");

  const closing = `\n\nIMPORTANT: Apply ALL ${services.length} changes listed above in a single pass. Every modification must be visible in the final image.`;

  return preamble + instructions + closing;
}

// ─── Main Handler ────────────────────────────────────────────────────────────

const VALID_SERVICES = [
  "color-shift",
  "vinyl-wrap",
  "vinyl-blackout",
  "window-tint",
  "rims-powder-coat",
  "ceramic-coating",
  "paint-correction",
  "ppf",
  "bodywork-repair",
  "rim-swap",
];

export async function POST(request: NextRequest) {
  try {
    // ── Rate limiting ──
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
      request.headers.get("x-real-ip") ??
      "unknown";

    const ipCheck = ipLimiter.check(ip);
    if (!ipCheck.success) {
      return NextResponse.json(
        { error: "Too many requests — please try again later." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(ipCheck.resetIn / 1000)) } }
      );
    }

    const globalCheck = globalLimiter.check("global");
    if (!globalCheck.success) {
      return NextResponse.json(
        { error: "Service is experiencing high demand — please try again shortly." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(globalCheck.resetIn / 1000)) } }
      );
    }

    if (!process.env.GOOGLE_AI_API_KEY) {
      return NextResponse.json(
        { error: "AI preview service is not configured. Please add GOOGLE_AI_API_KEY." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { image } = body as { image?: string };

    if (!image) {
      return NextResponse.json(
        { error: "Missing required field: image" },
        { status: 400 }
      );
    }

    // ── Validate image data URI ──
    const imageError = validateImageDataUri(image);
    if (imageError) {
      return NextResponse.json({ error: imageError }, { status: 400 });
    }

    // ── Combo mode: request body has `services` array ──
    if (Array.isArray(body.services)) {
      const services = body.services as ComboServiceInput[];

      if (services.length < 2 || services.length > 4) {
        return NextResponse.json(
          { error: "Combo mode requires 2–4 services." },
          { status: 400 }
        );
      }

      const invalidService = services.find((s) => !VALID_SERVICES.includes(s.service));
      if (invalidService) {
        return NextResponse.json(
          { error: `Unknown service: "${invalidService.service}"` },
          { status: 400 }
        );
      }

      const conflicts = findZoneConflicts(services.map((s) => s.service));
      if (conflicts.length > 0) {
        return NextResponse.json(
          { error: `Conflicting services: ${conflicts.join("; ")}` },
          { status: 400 }
        );
      }

      // Sanitise combo service inputs
      const sanitisedServices: ComboServiceInput[] = services.map((s) => ({
        ...s,
        brand: s.brand ? sanitizeInput(s.brand, 50) : undefined,
        wrapColorName: s.wrapColorName ? sanitizeInput(s.wrapColorName, 50) : undefined,
        finish: s.finish && (VALID_FINISHES as readonly string[]).includes(s.finish) ? s.finish : undefined,
        tintArea: s.tintArea && (VALID_TINT_AREAS as readonly string[]).includes(s.tintArea) ? s.tintArea : undefined,
        blackoutZones: s.blackoutZones?.filter((z) => z in BLACKOUT_ZONE_LABELS),
      }));

      const prompt = buildComboPrompt(sanitisedServices);
      const serviceNames = services.map((s) => s.service).join(", ");
      console.log(`[vehicle-preview] Processing combo [${serviceNames}] via ${PREMIUM_MODEL}...`);
      const resultUrl = await editImageWithGemini(image, prompt, undefined, PREMIUM_MODEL);
      console.log(`[vehicle-preview] Combo complete`);

      return NextResponse.json({ url: resultUrl });
    }

    // ── Single service mode (existing behavior) ──
    const {
      service,
      color,
      finish,
      brand,
      wrapColorName,
      blackoutZones,
      tintPercentage,
      tintArea,
      wheelModel,
      wheelDescription,
      wheelImageBase64,
      wheelSize,
    } = body as {
      service: string;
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
      wheelSize?: number;
    };

    if (!service) {
      return NextResponse.json(
        { error: "Missing required field: service (or services array for combo)" },
        { status: 400 }
      );
    }

    if (!VALID_SERVICES.includes(service)) {
      return NextResponse.json(
        { error: `Unknown service: "${service}"` },
        { status: 400 }
      );
    }

    // ── Sanitise user-provided free-text fields ──
    const safeBrand = brand ? sanitizeInput(brand, 50) : undefined;
    const safeWrapColorName = wrapColorName ? sanitizeInput(wrapColorName, 50) : undefined;
    const safeWheelModel = wheelModel ? sanitizeInput(wheelModel, 80) : undefined;
    const safeWheelDescription = wheelDescription ? sanitizeInput(wheelDescription, 200) : undefined;
    const safeFinish = finish && (VALID_FINISHES as readonly string[]).includes(finish) ? finish : undefined;
    const safeTintArea = tintArea && (VALID_TINT_AREAS as readonly string[]).includes(tintArea) ? tintArea : undefined;
    const safeBlackoutZones = blackoutZones?.filter((z) => z in BLACKOUT_ZONE_LABELS);
    const safeWheelSize =
      typeof wheelSize === "number" &&
      Number.isInteger(wheelSize) &&
      wheelSize >= 14 &&
      wheelSize <= 26
        ? wheelSize
        : undefined;

    // Validate wheelImageBase64 if provided
    if (wheelImageBase64) {
      const wheelImageError = validateImageDataUri(wheelImageBase64);
      if (wheelImageError) {
        return NextResponse.json({ error: `Reference image: ${wheelImageError}` }, { status: 400 });
      }
    }

    const colorInfo =
      resolveColor(color) ??
      (safeWrapColorName
        ? { name: safeWrapColorName, kind: "solid" as PaintKind }
        : undefined);

    const prompt = buildPrompt(
      service,
      color,
      colorInfo,
      safeFinish,
      safeBrand,
      safeWrapColorName,
      safeBlackoutZones,
      tintPercentage,
      safeTintArea,
      safeWheelModel,
      safeWheelDescription,
      safeWheelSize
    );

    const modelId = PREMIUM_SERVICES.has(service) ? PREMIUM_MODEL : STANDARD_MODEL;
    console.log(`[vehicle-preview] Processing ${service}${safeWheelSize ? ` @ ${safeWheelSize}"` : ""} via ${modelId}...`);
    const resultUrl = await editImageWithGemini(
      image,
      prompt,
      service === "rim-swap" ? wheelImageBase64 : undefined,
      modelId
    );
    console.log(`[vehicle-preview] ${service} complete`);

    return NextResponse.json({ url: resultUrl });
  } catch (err) {
    console.error("[vehicle-preview] AI processing error:", err);

    const message =
      err instanceof Error ? err.message : "Unknown error occurred";

    const isRateLimit =
      message.includes("429") ||
      message.includes("RESOURCE_EXHAUSTED") ||
      message.includes("quota");

    const res = NextResponse.json(
      {
        error: isRateLimit
          ? "AI service is busy — please wait a moment and try again."
          : `AI processing failed: ${message}`,
      },
      { status: isRateLimit ? 429 : 500 }
    );
    if (isRateLimit) res.headers.set("retry-after", "8");
    return res;
  }
}
