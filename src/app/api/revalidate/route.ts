import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

// Sanity webhook → on-demand ISR revalidation
// Docs: https://www.sanity.io/docs/webhooks

/** Timing-safe secret comparison to prevent timing attacks. */
function secretsMatch(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export async function POST(req: NextRequest) {
  const expectedSecret = process.env.SANITY_WEBHOOK_SECRET;
  if (!expectedSecret) {
    console.error("[revalidate] SANITY_WEBHOOK_SECRET is not configured");
    return NextResponse.json({ message: "Webhook not configured" }, { status: 500 });
  }

  const secret = req.headers.get("x-webhook-secret");
  if (!secret || !secretsMatch(secret, expectedSecret)) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  let body: { _type?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const docType = body._type;

  // Always revalidate the general sanity tag
  revalidateTag("sanity", "max");

  // Revalidate the specific document type tag if provided
  if (docType) {
    revalidateTag(docType, "max");
  }

  return NextResponse.json({
    revalidated: true,
    tag: docType ?? "sanity",
    now: Date.now(),
  });
}
