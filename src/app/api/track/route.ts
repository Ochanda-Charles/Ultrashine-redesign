import { NextResponse } from "next/server";
import { google } from "googleapis";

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

// ─── Google Sheets Auth ─────────────────────────────────────────────────────

function getSheetsClient() {
  const keyJson = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  if (!keyJson) return null;

  try {
    const credentials = JSON.parse(keyJson);
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    return google.sheets({ version: "v4", auth });
  } catch {
    console.error("[track] Failed to parse GOOGLE_SERVICE_ACCOUNT_KEY");
    return null;
  }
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
  const sheetId = process.env.GOOGLE_SHEET_ID;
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

  // Append to Google Sheet
  try {
    const sheets = getSheetsClient();
    if (!sheets) {
      return NextResponse.json({ success: true, note: "sheets_auth_failed" });
    }

    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: "Website Leads!A:I",
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [row] },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[track] Sheets append error:", error);
    return NextResponse.json(
      { error: "Failed to log" },
      { status: 500 },
    );
  }
}
