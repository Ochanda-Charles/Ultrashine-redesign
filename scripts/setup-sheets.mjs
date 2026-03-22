/**
 * Setup & format all Google Sheets tabs:
 *   - "Website Leads" (raw event log)
 *   - "Tracking" (Jose's conversion tracker)
 *   - "Monthly Summary" (automated dashboard)
 *
 * Run: node scripts/setup-sheets.mjs
 */

import { google } from "googleapis";
import { readFileSync } from "fs";
import { resolve } from "path";

// ─── Load env vars from .env.local ──────────────────────────────────────────

const envPath = resolve(process.cwd(), "ultrashine-auto/.env.local");
const envContent = readFileSync(envPath, "utf-8");
const env = {};
for (const line of envContent.split("\n")) {
  const match = line.match(/^([A-Z_]+)=(.*)/);
  if (match) env[match[1]] = match[2];
}

const SHEET_ID = env.GOOGLE_SHEET_ID;
const credentials = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_KEY);

const auth = new google.auth.GoogleAuth({
  credentials,
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});
const sheets = google.sheets({ version: "v4", auth });

// ─── Brand Colors ───────────────────────────────────────────────────────────

const COLORS = {
  // Header: dark charcoal with white text
  headerBg: { red: 0.15, green: 0.15, blue: 0.15 },
  headerFg: { red: 1, green: 1, blue: 1 },
  // Section headers: light gray
  sectionBg: { red: 0.93, green: 0.93, blue: 0.93 },
  // Alternating rows
  altRowBg: { red: 0.97, green: 0.97, blue: 0.97 },
  // Status colors
  pendingBg: { red: 1, green: 0.95, blue: 0.8 },       // warm amber
  convertedBg: { red: 0.85, green: 0.95, blue: 0.85 },  // soft green
  lostBg: { red: 0.97, green: 0.87, blue: 0.87 },       // soft red
  // Channel colors
  whatsappBg: { red: 0.88, green: 0.97, blue: 0.88 },   // green tint
  phoneBg: { red: 0.88, green: 0.92, blue: 0.97 },      // blue tint
  emailBg: { red: 0.95, green: 0.90, blue: 0.97 },      // purple tint
};

// ─── Helpers ────────────────────────────────────────────────────────────────

async function getSheetIds() {
  const res = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const map = {};
  for (const s of res.data.sheets) {
    map[s.properties.title] = s.properties.sheetId;
  }
  return map;
}

function freezeRows(sheetId, count) {
  return {
    updateSheetProperties: {
      properties: {
        sheetId,
        gridProperties: { frozenRowCount: count },
      },
      fields: "gridProperties.frozenRowCount",
    },
  };
}

function headerFormat(sheetId, endCol) {
  return {
    repeatCell: {
      range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: endCol },
      cell: {
        userEnteredFormat: {
          backgroundColor: COLORS.headerBg,
          textFormat: {
            bold: true,
            fontSize: 10,
            foregroundColor: COLORS.headerFg,
          },
          horizontalAlignment: "CENTER",
          verticalAlignment: "MIDDLE",
          padding: { top: 6, bottom: 6, left: 8, right: 8 },
        },
      },
      fields: "userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,padding)",
    },
  };
}

function setColumnWidth(sheetId, startIndex, endIndex, pixelSize) {
  return {
    updateDimensionProperties: {
      range: { sheetId, dimension: "COLUMNS", startIndex, endIndex },
      properties: { pixelSize },
      fields: "pixelSize",
    },
  };
}

function setRowHeight(sheetId, startIndex, endIndex, pixelSize) {
  return {
    updateDimensionProperties: {
      range: { sheetId, dimension: "ROWS", startIndex, endIndex },
      properties: { pixelSize },
      fields: "pixelSize",
    },
  };
}

function conditionalColor(sheetId, colIndex, value, bgColor, maxRow = 500) {
  return {
    addConditionalFormatRule: {
      rule: {
        ranges: [{ sheetId, startRowIndex: 1, endRowIndex: maxRow, startColumnIndex: colIndex, endColumnIndex: colIndex + 1 }],
        booleanRule: {
          condition: {
            type: "TEXT_EQ",
            values: [{ userEnteredValue: value }],
          },
          format: { backgroundColor: bgColor },
        },
      },
      index: 0,
    },
  };
}

function alternatingColors(sheetId, endCol, maxRow = 500) {
  return {
    addBanding: {
      bandedRange: {
        range: { sheetId, startRowIndex: 0, endRowIndex: maxRow, startColumnIndex: 0, endColumnIndex: endCol },
        rowProperties: {
          headerColor: COLORS.headerBg,
          firstBandColor: { red: 1, green: 1, blue: 1 },
          secondBandColor: COLORS.altRowBg,
        },
      },
    },
  };
}

function borderBottom(sheetId, rowIndex, endCol) {
  return {
    updateBorders: {
      range: { sheetId, startRowIndex: rowIndex, endRowIndex: rowIndex + 1, startColumnIndex: 0, endColumnIndex: endCol },
      bottom: {
        style: "SOLID",
        width: 1,
        color: { red: 0.8, green: 0.8, blue: 0.8 },
      },
    },
  };
}

// ─── Clear existing conditional formatting & banding ────────────────────────

async function clearFormatting(sheetId) {
  // Get existing conditional format rules and banding
  const res = await sheets.spreadsheets.get({
    spreadsheetId: SHEET_ID,
    fields: "sheets(properties.sheetId,conditionalFormats,bandedRanges)",
  });

  const requests = [];

  for (const sheet of res.data.sheets) {
    if (sheet.properties.sheetId !== sheetId) continue;

    // Remove banded ranges
    if (sheet.bandedRanges) {
      for (const br of sheet.bandedRanges) {
        requests.push({ deleteBandedRange: { bandedRangeId: br.bandedRangeId } });
      }
    }

    // Remove conditional format rules (remove from end to avoid index shifting)
    if (sheet.conditionalFormats) {
      for (let i = sheet.conditionalFormats.length - 1; i >= 0; i--) {
        requests.push({ deleteConditionalFormatRule: { sheetId, index: i } });
      }
    }
  }

  if (requests.length > 0) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: { requests },
    });
  }
}

// ─── Website Leads Tab ──────────────────────────────────────────────────────

async function setupWebsiteLeads(sheetMap) {
  const sheetName = "Website Leads";
  const sheetId = sheetMap[sheetName];

  if (sheetId === undefined) {
    console.log(`⚠ Sheet "${sheetName}" not found. Create it manually first.`);
    return;
  }

  await clearFormatting(sheetId);

  // Set headers
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `'${sheetName}'!A1:I1`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[
        "Date",
        "Time",
        "Action",
        "Page",
        "Service Context",
        "UTM Source",
        "UTM Campaign",
        "Device",
        "Ref Code",
      ]],
    },
  });

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEET_ID,
    requestBody: {
      requests: [
        // Freeze header row
        freezeRows(sheetId, 1),
        // Header row styling
        headerFormat(sheetId, 9),
        // Header row height
        setRowHeight(sheetId, 0, 1, 36),
        // Column widths
        setColumnWidth(sheetId, 0, 1, 110),  // Date
        setColumnWidth(sheetId, 1, 2, 90),   // Time
        setColumnWidth(sheetId, 2, 3, 140),  // Action
        setColumnWidth(sheetId, 3, 4, 120),  // Page
        setColumnWidth(sheetId, 4, 5, 150),  // Service Context
        setColumnWidth(sheetId, 5, 6, 120),  // UTM Source
        setColumnWidth(sheetId, 6, 7, 140),  // UTM Campaign
        setColumnWidth(sheetId, 7, 8, 80),   // Device
        setColumnWidth(sheetId, 8, 9, 200),  // Ref Code
        // Alternating row colors
        alternatingColors(sheetId, 9),
        // Conditional formatting — action type colors
        conditionalColor(sheetId, 2, "whatsapp_click", COLORS.whatsappBg),
        conditionalColor(sheetId, 2, "phone_click", COLORS.phoneBg),
        conditionalColor(sheetId, 2, "email_click", COLORS.emailBg),
        // Conditional formatting — device colors
        conditionalColor(sheetId, 7, "mobile", { red: 0.93, green: 0.96, blue: 1 }),
        conditionalColor(sheetId, 7, "desktop", { red: 0.96, green: 0.93, blue: 1 }),
        // Bottom border on header
        borderBottom(sheetId, 0, 9),
        // Data rows: left-align text, center date/time/device
        {
          repeatCell: {
            range: { sheetId, startRowIndex: 1, endRowIndex: 500, startColumnIndex: 0, endColumnIndex: 2 },
            cell: { userEnteredFormat: { horizontalAlignment: "CENTER" } },
            fields: "userEnteredFormat.horizontalAlignment",
          },
        },
        {
          repeatCell: {
            range: { sheetId, startRowIndex: 1, endRowIndex: 500, startColumnIndex: 7, endColumnIndex: 8 },
            cell: { userEnteredFormat: { horizontalAlignment: "CENTER" } },
            fields: "userEnteredFormat.horizontalAlignment",
          },
        },
      ],
    },
  });

  console.log(`✓ "${sheetName}" formatted with headers, colors, and column widths`);
}

// ─── Tracking Tab (Jose's Conversion Tracker) ──────────────────────────────

async function setupTracking(sheetMap) {
  const sheetName = "Tracking";
  const sheetId = sheetMap[sheetName];

  if (sheetId === undefined) {
    console.log(`⚠ Sheet "${sheetName}" not found. Create it manually first.`);
    return;
  }

  await clearFormatting(sheetId);

  // Set headers
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `'${sheetName}'!A1:K1`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[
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
      ]],
    },
  });

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEET_ID,
    requestBody: {
      requests: [
        // Freeze header row
        freezeRows(sheetId, 1),
        // Header row styling
        headerFormat(sheetId, 11),
        // Header row height
        setRowHeight(sheetId, 0, 1, 36),
        // Column widths
        setColumnWidth(sheetId, 0, 1, 110),   // Date
        setColumnWidth(sheetId, 1, 2, 90),    // Time
        setColumnWidth(sheetId, 2, 3, 100),   // Channel
        setColumnWidth(sheetId, 3, 4, 120),   // Source Page
        setColumnWidth(sheetId, 4, 5, 150),   // Service Context
        setColumnWidth(sheetId, 5, 6, 80),    // Device
        setColumnWidth(sheetId, 6, 7, 160),   // Customer Name
        setColumnWidth(sheetId, 7, 8, 110),   // Converted?
        setColumnWidth(sheetId, 8, 9, 160),   // Service Booked
        setColumnWidth(sheetId, 9, 10, 130),  // Deal Value
        setColumnWidth(sheetId, 10, 11, 200), // Notes
        // Alternating row colors
        alternatingColors(sheetId, 11),
        // Dropdown for Converted? column (H = index 7)
        {
          setDataValidation: {
            range: { sheetId, startRowIndex: 1, endRowIndex: 500, startColumnIndex: 7, endColumnIndex: 8 },
            rule: {
              condition: {
                type: "ONE_OF_LIST",
                values: [
                  { userEnteredValue: "Pending" },
                  { userEnteredValue: "Yes" },
                  { userEnteredValue: "No" },
                ],
              },
              showCustomUi: true,
              strict: true,
            },
          },
        },
        // Dropdown for Service Booked column (I = index 8)
        {
          setDataValidation: {
            range: { sheetId, startRowIndex: 1, endRowIndex: 500, startColumnIndex: 8, endColumnIndex: 9 },
            rule: {
              condition: {
                type: "ONE_OF_LIST",
                values: [
                  { userEnteredValue: "Ceramic Coating" },
                  { userEnteredValue: "PPF" },
                  { userEnteredValue: "Vinyl Wrap" },
                  { userEnteredValue: "Paint Correction" },
                  { userEnteredValue: "Window Tinting" },
                  { userEnteredValue: "Interior Detailing" },
                  { userEnteredValue: "Full Detail" },
                  { userEnteredValue: "Bodywork Repair" },
                  { userEnteredValue: "Velocity Forged Wheels" },
                  { userEnteredValue: "Other" },
                ],
              },
              showCustomUi: true,
              strict: false,
            },
          },
        },
        // Conditional formatting — Converted? status colors
        conditionalColor(sheetId, 7, "Pending", COLORS.pendingBg),
        conditionalColor(sheetId, 7, "Yes", COLORS.convertedBg),
        conditionalColor(sheetId, 7, "No", COLORS.lostBg),
        // Conditional formatting — Channel colors
        conditionalColor(sheetId, 2, "WhatsApp", COLORS.whatsappBg),
        conditionalColor(sheetId, 2, "Phone", COLORS.phoneBg),
        conditionalColor(sheetId, 2, "Email", COLORS.emailBg),
        // Center align date, time, channel, device, converted columns
        {
          repeatCell: {
            range: { sheetId, startRowIndex: 1, endRowIndex: 500, startColumnIndex: 0, endColumnIndex: 3 },
            cell: { userEnteredFormat: { horizontalAlignment: "CENTER" } },
            fields: "userEnteredFormat.horizontalAlignment",
          },
        },
        {
          repeatCell: {
            range: { sheetId, startRowIndex: 1, endRowIndex: 500, startColumnIndex: 5, endColumnIndex: 6 },
            cell: { userEnteredFormat: { horizontalAlignment: "CENTER" } },
            fields: "userEnteredFormat.horizontalAlignment",
          },
        },
        {
          repeatCell: {
            range: { sheetId, startRowIndex: 1, endRowIndex: 500, startColumnIndex: 7, endColumnIndex: 8 },
            cell: { userEnteredFormat: { horizontalAlignment: "CENTER", textFormat: { bold: true } } },
            fields: "userEnteredFormat(horizontalAlignment,textFormat)",
          },
        },
        // Deal Value — number format with comma separator
        {
          repeatCell: {
            range: { sheetId, startRowIndex: 1, endRowIndex: 500, startColumnIndex: 9, endColumnIndex: 10 },
            cell: {
              userEnteredFormat: {
                numberFormat: { type: "NUMBER", pattern: "#,##0" },
                horizontalAlignment: "RIGHT",
              },
            },
            fields: "userEnteredFormat(numberFormat,horizontalAlignment)",
          },
        },
        // Bottom border on header
        borderBottom(sheetId, 0, 11),
      ],
    },
  });

  console.log(`✓ "${sheetName}" formatted with headers, dropdowns, status colors, and column widths`);
}

// ─── Monthly Summary Tab ────────────────────────────────────────────────────

async function setupMonthlySummary(sheetMap) {
  const sheetName = "Monthly Summary";
  const sheetId = sheetMap[sheetName];

  if (sheetId === undefined) {
    console.log(`⚠ Sheet "${sheetName}" not found. Create it manually first.`);
    return;
  }

  await clearFormatting(sheetId);

  const values = [
    ["Metric", "This Month", "Last Month", "Trend"],
    ["── TRAFFIC ──", "", "", ""],
    [
      "Total WhatsApp Clicks",
      `=COUNTIFS('Website Leads'!C:C,"whatsapp_click",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))`,
      `=COUNTIFS('Website Leads'!C:C,"whatsapp_click",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY())-1,1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY()),1))`,
      `=IF(C4=0,"—",IF(B4>C4,"↑ "&TEXT((B4-C4)/C4,"0%"),IF(B4<C4,"↓ "&TEXT((C4-B4)/C4,"0%"),"→ same")))`,
    ],
    [
      "Total Phone Clicks",
      `=COUNTIFS('Website Leads'!C:C,"phone_click",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))`,
      `=COUNTIFS('Website Leads'!C:C,"phone_click",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY())-1,1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY()),1))`,
      `=IF(C5=0,"—",IF(B5>C5,"↑ "&TEXT((B5-C5)/C5,"0%"),IF(B5<C5,"↓ "&TEXT((C5-B5)/C5,"0%"),"→ same")))`,
    ],
    [
      "Total Email Clicks",
      `=COUNTIFS('Website Leads'!C:C,"email_click",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))`,
      `=COUNTIFS('Website Leads'!C:C,"email_click",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY())-1,1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY()),1))`,
      `=IF(C6=0,"—",IF(B6>C6,"↑ "&TEXT((B6-C6)/C6,"0%"),IF(B6<C6,"↓ "&TEXT((C6-B6)/C6,"0%"),"→ same")))`,
    ],
    [
      "Total All Contacts",
      `=B4+B5+B6`,
      `=C4+C5+C6`,
      `=IF(C7=0,"—",IF(B7>C7,"↑ "&TEXT((B7-C7)/C7,"0%"),IF(B7<C7,"↓ "&TEXT((C7-B7)/C7,"0%"),"→ same")))`,
    ],
    ["── SOURCES ──", "", "", ""],
    [
      "Top UTM Source",
      `=IFERROR(INDEX('Website Leads'!F:F,MATCH(1,('Website Leads'!A:A>=DATE(YEAR(TODAY()),MONTH(TODAY()),1))*('Website Leads'!F:F<>"")*1,0)),"none yet")`,
      "",
      "",
    ],
    [
      "Clicks from Homepage",
      `=COUNTIFS('Website Leads'!D:D,"home*",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))`,
      `=COUNTIFS('Website Leads'!D:D,"home*",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY())-1,1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY()),1))`,
      "",
    ],
    [
      "Clicks from Contact Page",
      `=COUNTIFS('Website Leads'!D:D,"contact*",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))`,
      `=COUNTIFS('Website Leads'!D:D,"contact*",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY())-1,1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY()),1))`,
      "",
    ],
    [
      "Clicks from Footer",
      `=COUNTIFS('Website Leads'!D:D,"footer*",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))`,
      `=COUNTIFS('Website Leads'!D:D,"footer*",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY())-1,1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY()),1))`,
      "",
    ],
    ["── CONVERSIONS ──", "", "", ""],
    [
      "Leads Received",
      `=COUNTIFS(Tracking!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))`,
      `=COUNTIFS(Tracking!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY())-1,1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY()),1))`,
      "",
    ],
    [
      "Leads Converted",
      `=COUNTIFS(Tracking!H:H,"Yes",Tracking!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))`,
      `=COUNTIFS(Tracking!H:H,"Yes",Tracking!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY())-1,1),Tracking!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY()),1))`,
      "",
    ],
    [
      "Conversion Rate",
      `=IFERROR(B16/B15,"—")`,
      `=IFERROR(C16/C15,"—")`,
      "",
    ],
    [
      "Total Revenue (KES)",
      `=SUMPRODUCT((Tracking!H:H="Yes")*(Tracking!A:A>=DATE(YEAR(TODAY()),MONTH(TODAY()),1))*(Tracking!A:A<DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))*(Tracking!J:J))`,
      `=SUMPRODUCT((Tracking!H:H="Yes")*(Tracking!A:A>=DATE(YEAR(TODAY()),MONTH(TODAY())-1,1))*(Tracking!A:A<DATE(YEAR(TODAY()),MONTH(TODAY()),1))*(Tracking!J:J))`,
      `=IF(C18=0,"—",IF(B18>C18,"↑ "&TEXT((B18-C18)/C18,"0%"),IF(B18<C18,"↓ "&TEXT((C18-B18)/C18,"0%"),"→ same")))`,
    ],
    [
      "Avg Deal Value (KES)",
      `=IFERROR(B18/B16,"—")`,
      `=IFERROR(C18/C16,"—")`,
      "",
    ],
    ["── DEVICE ──", "", "", ""],
    [
      "Mobile Clicks",
      `=COUNTIFS('Website Leads'!H:H,"mobile",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))`,
      `=COUNTIFS('Website Leads'!H:H,"mobile",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY())-1,1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY()),1))`,
      "",
    ],
    [
      "Desktop Clicks",
      `=COUNTIFS('Website Leads'!H:H,"desktop",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY())+1,1))`,
      `=COUNTIFS('Website Leads'!H:H,"desktop",'Website Leads'!A:A,">="&DATE(YEAR(TODAY()),MONTH(TODAY())-1,1),'Website Leads'!A:A,"<"&DATE(YEAR(TODAY()),MONTH(TODAY()),1))`,
      "",
    ],
    [
      "Mobile %",
      `=IFERROR(B21/(B21+B22),"—")`,
      `=IFERROR(C21/(C21+C22),"—")`,
      "",
    ],
  ];

  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `'${sheetName}'!A1:D23`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });

  // Section header rows (0-indexed): 1, 7, 12, 19
  const sectionRows = [1, 7, 12, 19];

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEET_ID,
    requestBody: {
      requests: [
        // Freeze header row
        freezeRows(sheetId, 1),
        // Header row styling
        headerFormat(sheetId, 4),
        // Header row height
        setRowHeight(sheetId, 0, 1, 36),
        // Section header styling
        ...sectionRows.map((row) => ({
          repeatCell: {
            range: { sheetId, startRowIndex: row, endRowIndex: row + 1, startColumnIndex: 0, endColumnIndex: 4 },
            cell: {
              userEnteredFormat: {
                textFormat: { bold: true, fontSize: 10 },
                backgroundColor: COLORS.sectionBg,
              },
            },
            fields: "userEnteredFormat(textFormat,backgroundColor)",
          },
        })),
        // Section header bottom borders
        ...sectionRows.map((row) => borderBottom(sheetId, row, 4)),
        // "Total" rows bold (rows 6, 22 → indices 6, 22)
        ...[6, 22].map((row) => ({
          repeatCell: {
            range: { sheetId, startRowIndex: row, endRowIndex: row + 1, startColumnIndex: 0, endColumnIndex: 4 },
            cell: { userEnteredFormat: { textFormat: { bold: true } } },
            fields: "userEnteredFormat.textFormat",
          },
        })),
        // Conversion rate as percentage
        ...[16, 22].map((row) => ({
          repeatCell: {
            range: { sheetId, startRowIndex: row, endRowIndex: row + 1, startColumnIndex: 1, endColumnIndex: 3 },
            cell: {
              userEnteredFormat: {
                numberFormat: { type: "PERCENT", pattern: "0%" },
              },
            },
            fields: "userEnteredFormat.numberFormat",
          },
        })),
        // Revenue as number with commas
        ...[17, 18].map((row) => ({
          repeatCell: {
            range: { sheetId, startRowIndex: row, endRowIndex: row + 1, startColumnIndex: 1, endColumnIndex: 3 },
            cell: {
              userEnteredFormat: {
                numberFormat: { type: "NUMBER", pattern: "#,##0" },
              },
            },
            fields: "userEnteredFormat.numberFormat",
          },
        })),
        // Column widths
        setColumnWidth(sheetId, 0, 1, 220),  // Metric
        setColumnWidth(sheetId, 1, 2, 140),  // This Month
        setColumnWidth(sheetId, 2, 3, 140),  // Last Month
        setColumnWidth(sheetId, 3, 4, 120),  // Trend
        // Center-align numbers
        {
          repeatCell: {
            range: { sheetId, startRowIndex: 1, endRowIndex: 23, startColumnIndex: 1, endColumnIndex: 4 },
            cell: { userEnteredFormat: { horizontalAlignment: "CENTER" } },
            fields: "userEnteredFormat.horizontalAlignment",
          },
        },
        // Bottom border on header
        borderBottom(sheetId, 0, 4),
      ],
    },
  });

  console.log(`✓ "${sheetName}" formatted with formulas, section headers, and number formatting`);
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function main() {
  console.log("Setting up & formatting Google Sheets...\n");

  const sheetMap = await getSheetIds();
  console.log("Found tabs:", Object.keys(sheetMap).join(", "), "\n");

  await setupWebsiteLeads(sheetMap);
  await setupTracking(sheetMap);
  await setupMonthlySummary(sheetMap);

  console.log("\n✓ All done! Open your Google Sheet to verify.");
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
