import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { ipLimiter, globalLimiter } from "@/lib/rate-limit";

// ─── Google Gemini Vehicle Preview API ──────────────────────────────────────
// Single-step pipeline: send car image + instruction → receive edited image.
// Mixed-model strategy: standard (2.5 Flash) for simple edits, premium (3.1 Flash) for complex ones.

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY ?? "");

// ─── Model Tier Configuration ────────────────────────────────────────────────
// Standard: fast & cheap for simple edits (color swaps, tints, blackouts)
// Premium:  higher quality for nuanced/multi-image edits (rim-swap, combo, subtle finishes)

const STANDARD_MODEL = "gemini-2.5-flash-image";
const PREMIUM_MODEL = "gemini-3.1-flash-image-preview";

const PREMIUM_SERVICES = new Set([
  "rim-swap",        // multi-image reference matching
  "ceramic-coating", // subtle gloss/reflection enhancement
  "paint-correction",// precise imperfection removal
  "ppf",             // barely-visible protective film
]);

// ─── Color Name Mapping ──────────────────────────────────────────────────────

const COLOR_NAMES: Record<string, string> = {
  "#E74C3C": "Racing Red",
  "#1A237E": "Midnight Blue",
  "#F5F5F0": "Pearl White",
  "#004225": "British Racing Green",
  "#8C8C8C": "Nardo Grey",
  "#FF6B35": "Sunset Orange",
  "#4A148C": "Deep Purple",
  "#1A1A1A": "Frozen Black",
  "#00BCD4": "Miami Blue",
  "#FFD600": "Solar Yellow",
  "#C0C0C0": "Silver",
  "#800020": "Burgundy",
  "#2F4F4F": "Dark Slate",
  "#DAA520": "Goldenrod",
  "#FF1493": "Hot Pink",
  "#228B22": "Forest Green",
  "#4169E1": "Royal Blue",
  "#D2691E": "Copper",
  "#808000": "Olive",
  "#FF4500": "Orange Red",
};

function getColorName(hex?: string): string | undefined {
  if (!hex) return undefined;
  return COLOR_NAMES[hex.toUpperCase()] ?? hex;
}

// ─── Blackout Zone Descriptions ─────────────────────────────────────────────

const BLACKOUT_ZONE_LABELS: Record<string, string> = {
  "front-grille": "front grille and grille chrome trim",
  "window-trim": "window trim and window chrome surrounds",
  "chrome-bumper": "bumper chrome trim and chrome accents",
  "trunk-chrome": "trunk chrome trim, rear diffuser chrome, and rear badge surround",
  "roof": "roof panel",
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

function buildPrompt(
  service: string,
  color?: string,
  colorName?: string,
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
  switch (service) {
    case "color-shift":
      return `Change ONLY the car body paint color to ${colorName ?? color ?? "red"}. The paint should have a smooth, realistic automotive paint finish with proper reflections and highlights. Keep the background, wheels, windows, lights, interior, and ALL surroundings EXACTLY the same. Do not change the car model, shape, angle, or any other detail.`;

    case "vinyl-wrap":
      return `Apply a ${finish ?? "gloss"} ${wrapColorName ?? colorName ?? color ?? "dark blue"} vinyl wrap to ONLY the car body panels (hood, fenders, doors, bumpers, trunk, roof). The wrap should look like a professional ${brand ? brand + " " : ""}vinyl film with realistic ${finish ?? "gloss"} texture and proper light reflections. Keep the background, wheels, windows, lights, and all surroundings EXACTLY the same.`;

    case "rims-powder-coat":
      return `Change ONLY the wheel rims and alloy wheels to a ${colorName ?? color ?? "gold"} powder coat finish. The rims should have an even, smooth powder coated surface with metallic sheen. Keep the car body paint, tires, background, and everything else EXACTLY unchanged.`;

    case "vinyl-blackout": {
      const zones = (blackoutZones ?? [])
        .map((z) => BLACKOUT_ZONE_LABELS[z] ?? z)
        .join(", ");
      return `Apply a professional gloss black chrome delete treatment to the following areas of this car: ${zones || "all chrome trim"}. Make the chrome trim in those areas turn to smooth, even gloss black coating. Keep the car body paint color, background, wheels, and everything else EXACTLY the same.`;
    }

    case "window-tint":
      return `Apply ${tintPercentage ?? 35}% window tint to the ${tintArea === "windshield" ? "windshield" : "side and rear windows"} of this car. The tint should look like a professional ceramic window film — dark, even, and realistic. The ${tintPercentage ?? 35}% means ${(tintPercentage ?? 35) <= 20 ? "very dark, almost limo-dark" : (tintPercentage ?? 35) <= 35 ? "medium-dark" : "light"} tint. Keep the car body, paint color, background, and all other elements EXACTLY the same.`;

    case "ceramic-coating":
      return `Show this exact car with a professional ceramic coating applied. The paint should have an extremely deep, wet-look gloss with mirror-like reflections and dramatically enhanced color depth. The finish should look showroom-perfect — like the car was just detailed with a premium ceramic coating. Keep the EXACT same color, car model, angle, background, and all details. Only enhance the paint gloss and reflection quality.`;

    case "paint-correction":
      return `Show this exact car after professional paint correction and polishing. Remove all swirl marks, light scratches, oxidation, water spots, and paint imperfections. The paint should look absolutely flawless with perfect clarity, depth, and mirror-like reflections. Keep the EXACT same color, car model, angle, background, and all other details identical. Only improve the paint surface quality.`;

    case "ppf":
      return `Show this exact car with paint protection film (PPF / clear bra) applied to the front bumper, hood, fenders, and side mirrors. The PPF should be subtly visible — a very slight glossy protective layer with barely visible edge lines where the film wrapping ends. The film should have a very slight orange-peel texture that catches light differently than bare paint. Keep the EXACT same color, car model, angle, background, and all other details unchanged.`;

    case "bodywork-repair":
      return `Remove all dents, scratches, paint chips, scuffs, and body damage from this car. Make the bodywork look pristine, flawless, and factory-new. Keep the EXACT same paint color, car model, angle, background, and all other details identical. Only repair the body damage.`;

    case "rim-swap": {
      const sizeClause = wheelSize
        ? ` ${describeWheelSize(wheelSize)}`
        : "";
      const tireClause = wheelSize
        ? ` The tire diameter (rim + sidewall) should stay close to the car's original overall wheel diameter so the ride height looks natural — only the rim-to-sidewall ratio changes.`
        : "";
      return `The FIRST image shows the exact wheel/rim design to use as reference. Replace ONLY the wheels/rims on the car in the SECOND image with wheels that look EXACTLY like the ones shown in the first reference image — same spoke pattern, same finish, same style. The wheels should be ${wheelSize ? `${wheelSize}-inch ` : ""}${wheelModel ?? "premium forged"} wheels.${sizeClause}${tireClause} ${wheelDescription ? `Additional details: ${wheelDescription}.` : ""} Fit them properly with correct proportions relative to the car, with realistic shadows, reflections, and depth. Keep the car body, paint color, background, and ALL other elements EXACTLY the same. Only change the wheel rims/alloys (and the tire sidewall profile as needed to match the new rim diameter).`;
    }

    default:
      return `Enhance this car photo to look more professional and polished. Keep all details the same.`;
  }
}

// ─── Gemini Image Edit ──────────────────────────────────────────────────────

async function editImageWithGemini(
  imageBase64: string,
  prompt: string,
  referenceImageBase64?: string,
  modelId: string = STANDARD_MODEL
): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: modelId,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    generationConfig: {
      responseModalities: ["TEXT", "IMAGE"],
    } as any,
  });

  // Strip data URI prefix to get raw base64
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
  const mimeType = imageBase64.match(/^data:(image\/\w+);/)?.[1] ?? "image/jpeg";

  // Build content parts — reference image first (if provided), then car image, then prompt
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const contentParts: any[] = [];

  if (referenceImageBase64) {
    const refData = referenceImageBase64.replace(/^data:image\/\w+;base64,/, "");
    const refMime = referenceImageBase64.match(/^data:(image\/\w+);/)?.[1] ?? "image/jpeg";
    contentParts.push({ inlineData: { mimeType: refMime, data: refData } });
  }

  contentParts.push({ inlineData: { mimeType, data: base64Data } });
  contentParts.push({ text: prompt });

  const result = await model.generateContent(contentParts);

  const response = result.response;
  const parts = response.candidates?.[0]?.content?.parts;

  if (!parts) {
    throw new Error("Gemini returned no content");
  }

  // Find the image part in the response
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
      const colorName = getColorName(s.color) ?? s.wrapColorName;
      const prompt = buildPrompt(
        s.service,
        s.color,
        colorName,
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

    const colorName = getColorName(color) ?? safeWrapColorName;

    const prompt = buildPrompt(
      service,
      color,
      colorName,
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
