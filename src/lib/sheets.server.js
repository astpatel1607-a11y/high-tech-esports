const SHEETS_API = "https://sheets.googleapis.com/v4/spreadsheets";
const SHEET_TAB = "Payments";
const HEADERS = ["Team", "Player / captain", "Transaction ID (UTR)", "Amount (INR)", "Status", "Submitted on"];

async function sheetsFetch(url, accessToken, init = {}) {
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Google Sheets ${response.status}${detail ? `: ${detail.slice(0, 160)}` : ""}`);
  }
  return response.json().catch(() => ({}));
}

const submittedOn = (value) =>
  value ? new Date(value).toISOString().slice(0, 16).replace("T", " ") : "";

/**
 * Creates the tournament's spreadsheet on first sync, then rewrites its Payments tab
 * with the current payment rows (team, player, transaction id, amount, status, date).
 */
export async function syncTournamentSheet({ accessToken, tournament, payments, sheetId }) {
  let spreadsheetId = sheetId || "";
  let spreadsheetUrl = tournament?.sheet_url || "";

  if (!spreadsheetId) {
    const created = await sheetsFetch(SHEETS_API, accessToken, {
      method: "POST",
      body: JSON.stringify({
        properties: { title: `HTE ${tournament.name} payments` },
        sheets: [{ properties: { title: SHEET_TAB } }],
      }),
    });
    spreadsheetId = created.spreadsheetId;
    spreadsheetUrl = created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;
  }

  const rows = payments.map((row) => [
    row.team_name || "",
    row.user_name || "",
    row.utr || "",
    Number(row.amount || 0),
    String(row.status || "").toUpperCase(),
    submittedOn(row.created_date),
  ]);

  await sheetsFetch(
    `${SHEETS_API}/${spreadsheetId}/values/${encodeURIComponent(`${SHEET_TAB}!A1:Z5000`)}:clear`,
    accessToken,
    { method: "POST", body: "{}" },
  );

  const range = `${SHEET_TAB}!A1:F${rows.length + 1}`;
  await sheetsFetch(
    `${SHEETS_API}/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=RAW`,
    accessToken,
    { method: "PUT", body: JSON.stringify({ values: [HEADERS, ...rows] }) },
  );

  return {
    spreadsheetId,
    spreadsheetUrl: spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}`,
    rows: rows.length,
  };
}