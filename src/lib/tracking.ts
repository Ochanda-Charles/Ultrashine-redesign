// ─── Tracking & Attribution ─────────────────────────────────────────────────
// Client-side tracking utilities for GA4 events, Google Sheets logging,
// WhatsApp ref codes, and UTM parameter capture.
// All functions are SSR-safe (no-op when window is undefined).

// ─── Types ──────────────────────────────────────────────────────────────────

export interface UTMParams {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
}

export type TrackableAction =
  | "whatsapp_click"
  | "phone_click"
  | "email_click"
  | "cta_clicked"
  | "vehicle_preview_used"
  | "service_page_viewed"
  | "gallery_viewed";

// Extend Window for gtag
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const UTM_STORAGE_KEY = "us_utm";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

// ─── UTM Capture ────────────────────────────────────────────────────────────

export function captureUTMParams(): void {
  if (typeof window === "undefined") return;

  const params = new URLSearchParams(window.location.search);
  const hasUTM = UTM_KEYS.some((key) => params.has(key));

  if (!hasUTM) return;

  const utm: UTMParams = {
    utm_source: params.get("utm_source") || "",
    utm_medium: params.get("utm_medium") || "",
    utm_campaign: params.get("utm_campaign") || "",
    utm_content: params.get("utm_content") || "",
    utm_term: params.get("utm_term") || "",
  };

  try {
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utm));
  } catch {
    // sessionStorage unavailable (private browsing, etc.)
  }
}

export function getStoredUTM(): UTMParams {
  const empty: UTMParams = {
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    utm_content: "",
    utm_term: "",
  };

  if (typeof window === "undefined") return empty;

  try {
    const stored = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!stored) return empty;
    return JSON.parse(stored) as UTMParams;
  } catch {
    return empty;
  }
}

// ─── Ref Code Generation ────────────────────────────────────────────────────

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 20);
}

export function generateRefCode(context?: string): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");

  const base = `WEB-${mm}${dd}-${hh}${min}`;
  if (!context) return base;

  return `${base}-${slugify(context)}`;
}

export function buildWhatsAppURL(
  number: string,
  message: string,
  context?: string,
): string {
  const refCode = generateRefCode(context);
  const fullMessage = `${message} [Ref: ${refCode}]`;
  return `https://wa.me/${number}?text=${encodeURIComponent(fullMessage)}`;
}

// ─── GA4 Events ─────────────────────────────────────────────────────────────

export function trackEvent(
  eventName: string,
  params?: Record<string, string>,
): void {
  if (typeof window === "undefined" || !window.gtag) return;

  const utm = getStoredUTM();
  window.gtag("event", eventName, {
    ...params,
    utm_source: utm.utm_source,
    utm_medium: utm.utm_medium,
    utm_campaign: utm.utm_campaign,
  });
}

// ─── Google Sheets Logging ──────────────────────────────────────────────────

function getDevice(): string {
  if (typeof navigator === "undefined") return "unknown";
  return /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : "desktop";
}

export function logToSheet(
  action: string,
  page: string,
  serviceContext?: string,
  refCode?: string,
): void {
  if (typeof window === "undefined") return;

  const utm = getStoredUTM();
  const now = new Date();

  const payload = JSON.stringify({
    action,
    page,
    serviceContext: serviceContext || "",
    utmSource: utm.utm_source,
    utmCampaign: utm.utm_campaign,
    device: getDevice(),
    refCode: refCode || "",
    timestamp: now.toISOString(),
  });

  // Use sendBeacon for non-blocking fire-and-forget
  const sent =
    typeof navigator.sendBeacon === "function" &&
    navigator.sendBeacon(
      "/api/track",
      new Blob([payload], { type: "application/json" }),
    );

  // Fallback to fetch if sendBeacon fails or is unavailable
  if (!sent) {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Silently fail — tracking should never break UX
    });
  }
}

// ─── Convenience Wrapper ────────────────────────────────────────────────────

export function trackAction(
  action: TrackableAction,
  page: string,
  serviceContext?: string,
): void {
  const refCode = generateRefCode(serviceContext || page);

  // Fire GA4 event
  trackEvent(action, {
    page,
    service_context: serviceContext || "",
    ref_code: refCode,
  });

  // Log to Google Sheet
  logToSheet(action, page, serviceContext, refCode);
}
