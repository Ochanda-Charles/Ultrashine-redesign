import { NextResponse } from "next/server";
import { getSheetsClient, getSheetId } from "@/lib/sheets";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const submitLimiter = new Map<string, RateLimitEntry>();
const SUBMIT_MAX_REQUESTS = 5;
const SUBMIT_WINDOW_MS = 60_000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = submitLimiter.get(ip);

  if (!entry || now >= entry.resetAt) {
    submitLimiter.set(ip, { count: 1, resetAt: now + SUBMIT_WINDOW_MS });
    return true;
  }

  if (entry.count < SUBMIT_MAX_REQUESTS) {
    entry.count++;
    return true;
  }

  return false;
}

interface SubmitPayload {
  name: string;
  phone: string;
  email?: string;
  serviceInterest?: string;
  vehicle?: string;
  message?: string;
  sourcePage?: string;
  device?: string;
}

function sanitize(value: unknown, maxLen = 200): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

function isValidPhone(value: string): boolean {
  return /^[+\d][\d\s()-]{6,20}$/.test(value);
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a minute." },
      { status: 429 },
    );
  }

  let body: SubmitPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = sanitize(body.name, 80);
  const phone = sanitize(body.phone, 30);
  const email = sanitize(body.email, 120);

  if (!name || name.length < 2) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!phone || !isValidPhone(phone)) {
    return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
  }
  if (email && !isValidEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }

  const serviceInterest = sanitize(body.serviceInterest, 40);
  const vehicle = sanitize(body.vehicle, 80);
  const message = sanitize(body.message, 500);
  const sourcePage = sanitize(body.sourcePage, 50);
  const device = sanitize(body.device, 20);

  const sheetId = getSheetId();
  if (!sheetId || !process.env.GOOGLE_SERVICE_ACCOUNT_KEY) {
    // Dev / unconfigured — accept the submission so the UI can show success,
    // but surface a note for observability.
    return NextResponse.json({ success: true, note: "sheets_not_configured" });
  }

  const now = new Date();
  const date = now.toLocaleDateString("en-KE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Africa/Nairobi",
  });
  const time = now.toLocaleTimeString("en-KE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Africa/Nairobi",
  });

  const row = [
    date,
    time,
    name,
    phone,
    email,
    serviceInterest,
    vehicle,
    message,
    sourcePage,
    device,
    "New",
  ];

  try {
    const sheets = getSheetsClient();
    if (!sheets) {
      return NextResponse.json({ success: true, note: "sheets_auth_failed" });
    }

    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: "Quote Requests!A:K",
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [row] },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[leads/submit] Sheets append error:", error);
    return NextResponse.json(
      { error: "Failed to submit. Please try WhatsApp or phone instead." },
      { status: 500 },
    );
  }
}
