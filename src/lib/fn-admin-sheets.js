import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { SHEETS_CONNECTOR_ID } from "@/lib/sheets-config";
import { syncTournamentSheet } from "@/lib/sheets.server";

function requireAdmin(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Administrators only."), { status: 403 });
  }
}

async function currentConnection(context) {
  if (!SHEETS_CONNECTOR_ID) return null;
  return context
    .getBase44()
    .asServiceRole.connectors.getCurrentAppUserConnection(SHEETS_CONNECTOR_ID)
    .catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
}

export const getSheetStatus = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ tournamentId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;
    const tournament = await db.entities.Tournament.get(data.tournamentId).catch(() => null);
    const connection = await currentConnection(context);

    return {
      connector_id: SHEETS_CONNECTOR_ID,
      configured: Boolean(SHEETS_CONNECTOR_ID),
      connected: Boolean(connection),
      sheet_url: tournament?.sheet_url || "",
    };
  });

export const syncPaymentsToSheet = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ tournamentId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;

    const connection = await currentConnection(context);
    if (!connection) throw new Error("Connect your Google account first.");

    const tournament = await db.entities.Tournament.get(data.tournamentId).catch(() => null);
    if (!tournament) throw new Error("Tournament not found.");

    const { items: payments } = await db.entities.Payment.filter(
      { tournament_id: data.tournamentId },
      { sort: "created_date", limit: 1000 },
    );

    const sheet = await syncTournamentSheet({
      accessToken: connection.accessToken,
      tournament,
      payments,
      sheetId: tournament.sheet_id || "",
    });

    await db.entities.Tournament.update(tournament.id, {
      sheet_id: sheet.spreadsheetId,
      sheet_url: sheet.spreadsheetUrl,
      sheet_synced_at: new Date().toISOString(),
    });

    return { sheet_url: sheet.spreadsheetUrl, rows: sheet.rows };
  });