import { NextResponse } from "next/server";
import { getSheetsClient, getSheetId } from "@/lib/sheets";

// ─── Rate Limiting ──────────────────────────────────────────────────────────
// Separate limiter for tracking endpoint (more generous than AI preview)

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const trackLimiter = new Map<string, RateLimitEntry>();
const TRACK_MAX_REQUESTS = 30; // per IP per window
const TRACK_WINDOW_MS = 60_000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = trackLimiter.get(ip);

  if (!entry || now >= entry.resetAt) {
    trackLimiter.set(ip, { count: 1, resetAt: now + TRACK_WINDOW_MS });
    return true;
  }

  if (entry.count < TRACK_MAX_REQUESTS) {
    entry.count++;
    return true;
  }

  return false;
}

// ─── Request Schema ─────────────────────────────────────────────────────────

interface TrackPayload {
  action: string;
  page: string;
  serviceContext?: string;
  utmSource?: string;
  utmCampaign?: string;
  device?: string;
  refCode?: string;
  timestamp?: string;
}

function sanitize(value: unknown, maxLen = 100): string {
  if (typeof value !== "string") return "";
  return value.replace(/[^\w\s\-./@ ]/g, "").slice(0, maxLen);
}

// ─── POST Handler ───────────────────────────────────────────────────────────

export async function POST(request: Request) {
  // Rate limit by IP
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429 },
    );
  }

  // Validate env
  const sheetId = getSheetId();
  if (!sheetId || !process.env.GOOGLE_SERVICE_ACCOUNT_KEY) {
    // Silently succeed if not configured — allows dev without Sheets setup
    return NextResponse.json({ success: true, note: "sheets_not_configured" });
  }

  // Parse body
  let body: TrackPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const action = sanitize(body.action, 30);
  if (!action) {
    return NextResponse.json({ error: "Missing action" }, { status: 400 });
  }

  // Build row
  const ts = body.timestamp ? new Date(body.timestamp) : new Date();
  const date = ts.toLocaleDateString("en-KE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Africa/Nairobi",
  });
  const time = ts.toLocaleTimeString("en-KE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Africa/Nairobi",
  });

  const row = [
    date,
    time,
    action,
    sanitize(body.page, 50),
    sanitize(body.serviceContext, 50),
    sanitize(body.utmSource, 50),
    sanitize(body.utmCampaign, 100),
    sanitize(body.device, 20),
    sanitize(body.refCode, 50),
  ];

  // Contact actions that should auto-populate the Tracking tab
  const contactActions = ["whatsapp_click", "phone_click", "email_click"];
  const isContactAction = contactActions.includes(action);

  // Append to Google Sheet
  try {
    const sheets = getSheetsClient();
    if (!sheets) {
      return NextResponse.json({ success: true, note: "sheets_auth_failed" });
    }

    // Always log to Website Leads
    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: "Website Leads!A:I",
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [row] },
    });

    // Auto-populate Tracking tab for contact actions
    if (isContactAction) {
      const channelLabels: Record<string, string> = {
        whatsapp_click: "WhatsApp",
        phone_click: "Phone",
        email_click: "Email",
      };

      const trackingRow = [
        date,                                           // Date
        time,                                           // Time
        channelLabels[action] || action,                // Channel
        sanitize(body.page, 50),                        // Source Page
        sanitize(body.serviceContext, 50),              // Service Context
        sanitize(body.device, 20),                      // Device
        "",                                             // Customer Name (Jose fills)
        "Pending",                                      // Converted? (Jose fills)
        "",                                             // Service Booked (Jose fills)
        "",                                             // Deal Value (Jose fills)
        "",                                             // Notes (Jose fills)
      ];

      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: "Tracking!A:K",
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [trackingRow] },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[track] Sheets append error:", error);
    return NextResponse.json(
      { error: "Failed to log" },
      { status: 500 },
    );
  }
}
