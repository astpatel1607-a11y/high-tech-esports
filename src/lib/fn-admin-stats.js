import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

function requireAdmin(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Administrators only."), { status: 403 });
  }
}

const scoreboardSchema = {
  type: "object",
  properties: {
    players: {
      type: "array",
      items: {
        type: "object",
        properties: {
          player_name: { type: "string" },
          kills: { type: "number" },
          damage: { type: "number" },
          assists: { type: "number" },
        },
        required: ["player_name"],
      },
    },
  },
  required: ["players"],
};

export const extractScoreboardStats = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      fileUri: z.string().min(1).max(500),
      teamName: z.string().trim().max(60).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;

    const result = await db.integrations.Core.InvokeLLM({
      prompt: `You are reading an esports match scoreboard screenshot${
        data.teamName ? ` for the team "${data.teamName}"` : ""
      }. The game is one of BGMI, Free Fire MAX or Valorant.

Read EVERY player row visible in the image and return their in-game name, kills (eliminations), total damage and assists.

Rules:
- Use the player name exactly as printed in the image (keep numbers and symbols that belong to the name, drop clan tags only if they are clearly a separate column).
- kills = eliminations / finishes / kills column.
- damage = damage dealt / DMG column. If the screenshot has no damage column, return 0.
- assists = assists / ASSIST column. If it does not exist, return 0.
- Ignore headers, totals, column labels, spectator rows and empty rows.
- Never invent players. Return only the players that are visible.
- Numbers must be plain integers without commas or symbols.`,
      file_urls: [data.fileUri],
      response_json_schema: scoreboardSchema,
    });

    const players = Array.isArray(result?.players) ? result.players : [];

    return {
      players: players
        .slice(0, 12)
        .map((row) => ({
          player_name: String(row.player_name || "").trim().slice(0, 24),
          kills: Math.max(0, Math.min(200, Math.round(Number(row.kills) || 0))),
          damage: Math.max(0, Math.min(100000, Math.round(Number(row.damage) || 0))),
          assists: Math.max(0, Math.min(200, Math.round(Number(row.assists) || 0))),
        }))
        .filter((row) => row.player_name),
    };
  });

export const saveTeamPlayerStats = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      matchId: z.string().min(1),
      teamId: z.string().min(1),
      rows: z
        .array(
          z.object({
            player_name: z.string().trim().min(1).max(24),
            kills: z.number().int().min(0).max(200).optional().default(0),
            damage: z.number().int().min(0).max(100000).optional().default(0),
            assists: z.number().int().min(0).max(200).optional().default(0),
            is_mvp: z.boolean().optional().default(false),
          }),
        )
        .min(1)
        .max(12),
    }),
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;

    const match = await db.entities.Match.get(data.matchId).catch(() => null);
    if (!match) throw new Error("Match not found.");
    const tournament = await db.entities.Tournament.get(match.tournament_id).catch(() => null);
    if (!tournament) throw new Error("Tournament not found.");

    const { items: registrations } = await db.entities.Registration.filter(
      { tournament_id: tournament.id, team_id: data.teamId, status: "approved" },
      { limit: 1 },
    );
    const registration = registrations[0];
    if (!registration) throw new Error("Player stats can only be saved for an approved team.");

    const mvpRow = data.rows.find((row) => row.is_mvp);
    if (mvpRow) {
      await db.entities.PlayerStat.updateMany(
        { match_id: match.id, is_mvp: true },
        { $set: { is_mvp: false } },
      );
    }

    await db.entities.PlayerStat.deleteMany({ match_id: match.id, team_id: data.teamId });

    await db.entities.PlayerStat.bulkCreate(
      data.rows.map((row) => ({
        match_id: match.id,
        tournament_id: tournament.id,
        game_slug: tournament.game_slug,
        match_number: match.match_number,
        team_id: data.teamId,
        team_name: registration.team_name,
        player_name: row.player_name,
        kills: row.kills,
        damage: row.damage,
        assists: row.assists,
        is_mvp: Boolean(mvpRow && mvpRow.player_name === row.player_name),
        published: true,
      })),
    );

    await db.entities.ActivityLog.create({
      admin_id: context.user.id,
      admin_name: context.user.full_name || context.user.email,
      action: "player_stats_saved",
      target_type: "match",
      target_id: match.id,
      details: `${registration.team_name} · ${data.rows.length} players`,
    });

    return { saved: data.rows.length, teamName: registration.team_name };
  });