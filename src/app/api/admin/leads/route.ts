import { NextResponse } from "next/server";
import { getSheetsClient, getSheetId } from "@/lib/sheets";

// ─── Auth Helper ────────────────────────────────────────────────────────────

function isAuthorized(request: Request): boolean {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return false;

  const token = authHeader.slice(7);
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;

  return token === password;
}

// ─── GET: Read Tracking tab ─────────────────────────────────────────────────

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sheetId = getSheetId();
  const sheets = getSheetsClient();
  if (!sheetId || !sheets) {
    return NextResponse.json({ error: "Sheets not configured" }, { status: 500 });
  }

  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "Tracking!A:K",
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) {
      return NextResponse.json({ leads: [] });
    }

    // Skip header row, map to objects
    const leads = rows.slice(1).map((row, index) => ({
      rowIndex: index + 2, // 1-indexed, +1 for header
      date: row[0] || "",
      time: row[1] || "",
      channel: row[2] || "",
      sourcePage: row[3] || "",
      serviceContext: row[4] || "",
      device: row[5] || "",
      customerName: row[6] || "",
      converted: row[7] || "Pending",
      serviceBooked: row[8] || "",
      dealValue: row[9] || "",
      notes: row[10] || "",
    }));

    // Return most recent first
    leads.reverse();

    return NextResponse.json({ leads });
  } catch (error) {
    console.error("[admin/leads] Read error:", error);
    return NextResponse.json({ error: "Failed to read leads" }, { status: 500 });
  }
}

// ─── PATCH: Update a row in Tracking tab ────────────────────────────────────

interface PatchPayload {
  rowIndex: number;
  customerName?: string;
  converted?: string;
  serviceBooked?: string;
  dealValue?: string;
  notes?: string;
}

export async function PATCH(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sheetId = getSheetId();
  const sheets = getSheetsClient();
  if (!sheetId || !sheets) {
    return NextResponse.json({ error: "Sheets not configured" }, { status: 500 });
  }

  let body: PatchPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { rowIndex } = body;
  if (!rowIndex || rowIndex < 2) {
    return NextResponse.json({ error: "Invalid rowIndex" }, { status: 400 });
  }

  // Build the update values for columns G-K (indices 6-10)
  const values = [
    body.customerName ?? "",
    body.converted ?? "Pending",
    body.serviceBooked ?? "",
    body.dealValue ?? "",
    body.notes ?? "",
  ];

  try {
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `Tracking!G${rowIndex}:K${rowIndex}`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [values] },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[admin/leads] Update error:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
