// ─── Shared Google Sheets Client ────────────────────────────────────────────
// Used by /api/track and /api/admin/leads routes.

import { google } from "googleapis";

export function getSheetsClient() {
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
    console.error("[sheets] Failed to parse GOOGLE_SERVICE_ACCOUNT_KEY");
    return null;
  }
}

export function getSheetId() {
  return process.env.GOOGLE_SHEET_ID || null;
}
