import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { ipLimiter } from "@/lib/rate-limit";

// ─── Image Content Validation ───────────────────────────────────────────────
// Quick text-only Gemini call to verify an uploaded image is actually a
// vehicle photo we can run preview services on. Catches NSFW, non-vehicle
// uploads, screenshots, drawings, etc. before they hit the expensive
// image-edit pipeline.

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_API_KEY ?? "" });
const CLASSIFIER_MODEL = "gemini-2.5-flash"; // text-capable, fast, cheap

const MAX_IMAGE_BYTES = 10_000_000;
const ALLOWED_IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"];

function validateImageDataUri(dataUri: string): string | null {
  if (dataUri.length > MAX_IMAGE_BYTES) {
    return "Image too large (max ~7.5 MB).";
  }
  const mimeMatch = dataUri.match(/^data:(image\/\w+);base64,/);
  if (!mimeMatch || !ALLOWED_IMAGE_MIMES.includes(mimeMatch[1])) {
    return "Invalid image format. Accepted: JPEG, PNG, WebP.";
  }
  return null;
}

interface ValidationResult {
  valid: boolean;
  reason?: string;
}

async function classifyImage(imageBase64: string): Promise<ValidationResult> {
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
  const mimeType =
    imageBase64.match(/^data:(image\/\w+);/)?.[1] ?? "image/jpeg";

  const instruction = `Analyze this image. Respond with ONLY a JSON object in this exact shape, no markdown, no explanation:
{"valid": boolean, "reason": "short reason in plain English (max 80 chars)"}

Set "valid": true ONLY if ALL of these are true:
- The image is a real photograph (not a drawing, render, cartoon, or AI-generated image)
- The main subject is a single road vehicle (car, SUV, truck, motorcycle, or similar)
- The vehicle is clearly visible and recognizable (not heavily blurred, cropped, or obscured)
- The image is appropriate for a professional automotive detailing business

Set "valid": false if:
- The image does not show a vehicle, or a vehicle is not the main subject
- The image contains people as the main subject, animals, food, products, screenshots, or text
- The image contains NSFW, explicit, violent, or otherwise inappropriate content
- The image is a drawing, cartoon, sketch, 3D render, or AI-generated artwork
- The vehicle is unrecognizable due to extreme blur, low light, or odd cropping
- Multiple vehicles compete for attention and no single subject is clear

Examples of reason strings (keep them this terse):
- "Not a vehicle"
- "Image is too blurry to use"
- "Looks like a drawing, not a real photo"
- "Contains inappropriate content"
- "Multiple vehicles — please use a photo of a single car"`;

  const response = await ai.models.generateContent({
    model: CLASSIFIER_MODEL,
    contents: [
      { inlineData: { mimeType, data: base64Data } },
      { text: instruction },
    ],
  });

  const text = (response.text ?? "").trim();
  // Strip markdown fences if Gemini added them
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as ValidationResult;
    if (typeof parsed.valid !== "boolean") {
      throw new Error("Missing 'valid' boolean in classifier response");
    }
    return {
      valid: parsed.valid,
      reason:
        typeof parsed.reason === "string"
          ? parsed.reason.slice(0, 120)
          : undefined,
    };
  } catch (err) {
    // Fail OPEN if the classifier returns garbage — don't block legit users
    // on a JSON parser hiccup. Log for investigation.
    console.warn(
      "[vehicle-preview/validate] Classifier parse failed:",
      text,
      err,
    );
    return { valid: true };
  }
}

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
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil(ipCheck.resetIn / 1000)),
          },
        },
      );
    }

    if (!process.env.GOOGLE_AI_API_KEY) {
      // If AI key isn't configured, fail open — the image-edit route will
      // surface the missing-key error on the actual generation call.
      return NextResponse.json({ valid: true });
    }

    const body = await request.json();
    const { image } = body as { image?: string };

    if (!image) {
      return NextResponse.json(
        { error: "Missing required field: image" },
        { status: 400 },
      );
    }

    const imageError = validateImageDataUri(image);
    if (imageError) {
      return NextResponse.json({ error: imageError }, { status: 400 });
    }

    const result = await classifyImage(image);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[vehicle-preview/validate] error:", err);
    // Fail open on any unexpected error — better UX to let user proceed
    // than to block them on a transient classifier issue.
    return NextResponse.json({ valid: true });
  }
}
