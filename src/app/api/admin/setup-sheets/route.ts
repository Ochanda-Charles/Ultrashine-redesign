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

// ─── POST: Initialize sheet tabs with headers + Monthly Summary formulas ────

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sheetId = getSheetId();
  const sheets = getSheetsClient();
  if (!sheetId || !sheets) {
    return NextResponse.json(
      { error: "Sheets not configured" },
      { status: 500 },
    );
  }

  try {
    // ── 1. Ensure Website Leads headers ─────────────────────────────────
    const leadsCheck = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "Website Leads!A1:I1",
    });

    if (!leadsCheck.data.values || leadsCheck.data.values.length === 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: "Website Leads!A1:I1",
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [
            [
              "Date",
              "Time",
              "Action",
              "Page",
              "Service Context",
              "UTM Source",
              "UTM Campaign",
              "Device",
              "Ref Code",
            ],
          ],
        },
      });
    }

    // ── 2. Ensure Tracking headers ──────────────────────────────────────
    const trackingCheck = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "Tracking!A1:K1",
    });

    if (
      !trackingCheck.data.values ||
      trackingCheck.data.values.length === 0
    ) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: "Tracking!A1:K1",
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [
            [
              "Date",
              "Time",
              "Channel",
              "Source Page",
              "Service Context",
              "Device",
              "Customer Name",
              "Converted?",
              "Service Booked",
              "Deal Value (KES)",
              "Notes",
            ],
          ],
        },
      });
    }

    // ── 2b. Ensure Quote Requests headers ───────────────────────────────
    try {
      const quoteCheck = await sheets.spreadsheets.values.get({
        spreadsheetId: sheetId,
        range: "Quote Requests!A1:K1",
      });

      if (
        !quoteCheck.data.values ||
        quoteCheck.data.values.length === 0
      ) {
        await sheets.spreadsheets.values.update({
          spreadsheetId: sheetId,
          range: "Quote Requests!A1:K1",
          valueInputOption: "USER_ENTERED",
          requestBody: {
            values: [
              [
                "Date",
                "Time",
                "Name",
                "Phone",
                "Email",
                "Service Interest",
                "Vehicle",
                "Message",
                "Source Page",
                "Device",
                "Status",
              ],
            ],
          },
        });
      }
    } catch {
      // Tab may not exist yet; ignore so the rest of setup proceeds.
    }

    // ── 3. Set up Monthly Summary tab ───────────────────────────────────

    // Headers row
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: "Monthly Summary!A1:L1",
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [
          [
            "Month",
            "Total Leads",
            "WhatsApp",
            "Phone",
            "Email",
            "Converted",
            "Conversion Rate",
            "Revenue (KES)",
            "Top Source Page",
            "Desktop",
            "Mobile",
            "Avg Deal Value (KES)",
          ],
        ],
      },
    });

    // Generate rows for 12 months
    // Each row uses formulas referencing the Tracking tab
    const monthRows: string[][] = [];
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    for (let i = 0; i < 12; i++) {
      const monthNum = String(i + 1);
      const row = i + 2; // Row number in the sheet (1-indexed, +1 for header)

      // Month name
      const monthName = months[i];

      // Total leads for this month: count rows in Tracking where MONTH(date) matches
      const totalLeads = `=COUNTIFS(Tracking!A:A,">="&DATE(YEAR(TODAY()),${monthNum},1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),${monthNum}+1,1))`;

      // WhatsApp clicks for this month
      const whatsapp = `=COUNTIFS(Tracking!A:A,">="&DATE(YEAR(TODAY()),${monthNum},1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),${monthNum}+1,1),Tracking!C:C,"WhatsApp")`;

      // Phone clicks for this month
      const phone = `=COUNTIFS(Tracking!A:A,">="&DATE(YEAR(TODAY()),${monthNum},1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),${monthNum}+1,1),Tracking!C:C,"Phone")`;

      // Email clicks for this month
      const email = `=COUNTIFS(Tracking!A:A,">="&DATE(YEAR(TODAY()),${monthNum},1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),${monthNum}+1,1),Tracking!C:C,"Email")`;

      // Converted count for this month
      const converted = `=COUNTIFS(Tracking!A:A,">="&DATE(YEAR(TODAY()),${monthNum},1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),${monthNum}+1,1),Tracking!H:H,"Yes")`;

      // Conversion rate
      const conversionRate = `=IF(B${row}=0,"—",TEXT(F${row}/B${row},"0%"))`;

      // Total revenue for this month
      const revenue = `=SUMPRODUCT((Tracking!A2:A>=DATE(YEAR(TODAY()),${monthNum},1))*(Tracking!A2:A<DATE(YEAR(TODAY()),${monthNum}+1,1))*(Tracking!H2:H="Yes")*IFERROR(VALUE(Tracking!J2:J),0))`;

      // Top source page (most common page for this month)
      const topSource = `=IF(B${row}=0,"—",IFERROR(INDEX(Tracking!D:D,MATCH(1,(Tracking!A:A>=DATE(YEAR(TODAY()),${monthNum},1))*(Tracking!A:A<DATE(YEAR(TODAY()),${monthNum}+1,1)),0)),"—"))`;

      // Desktop count
      const desktop = `=COUNTIFS(Tracking!A:A,">="&DATE(YEAR(TODAY()),${monthNum},1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),${monthNum}+1,1),Tracking!F:F,"desktop")`;

      // Mobile count
      const mobile = `=COUNTIFS(Tracking!A:A,">="&DATE(YEAR(TODAY()),${monthNum},1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),${monthNum}+1,1),Tracking!F:F,"mobile")`;

      // Avg deal value
      const avgDeal = `=IF(F${row}=0,"—",H${row}/F${row})`;

      monthRows.push([
        monthName,
        totalLeads,
        whatsapp,
        phone,
        email,
        converted,
        conversionRate,
        revenue,
        topSource,
        desktop,
        mobile,
        avgDeal,
      ]);
    }

    // Write all month rows
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: "Monthly Summary!A2:L13",
      valueInputOption: "USER_ENTERED",
      requestBody: { values: monthRows },
    });

    // Add a totals row at the bottom
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: "Monthly Summary!A15:L15",
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [
          [
            "TOTAL",
            "=SUM(B2:B13)",
            "=SUM(C2:C13)",
            "=SUM(D2:D13)",
            "=SUM(E2:E13)",
            "=SUM(F2:F13)",
            '=IF(B15=0,"—",TEXT(F15/B15,"0%"))',
            "=SUM(H2:H13)",
            "—",
            "=SUM(J2:J13)",
            "=SUM(K2:K13)",
            '=IF(F15=0,"—",H15/F15)',
          ],
        ],
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Sheet tabs initialized: Website Leads headers, Tracking headers, Monthly Summary formulas (12 months + totals).",
    });
  } catch (error) {
    console.error("[setup-sheets] Error:", error);
    return NextResponse.json(
      { error: "Failed to set up sheets" },
      { status: 500 },
    );
  }
}
