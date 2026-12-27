import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

export const createScoringProfile = createServerFn({ method: "POST" }).middleware([requireUser])
  .validator(z.object({ name: z.string().trim().min(3).max(80), gameId: z.string().min(1).max(100) }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") throw new Error("Administrators only.");
    const db = context.getBase44().asServiceRole;
    const game = await db.entities.Game.get(data.gameId);
    const count = await db.entities.ScoringConfig.count({ game_slug: game.slug });
    const record = await db.entities.ScoringConfig.create({ name: data.name, game_slug: game.slug, type: game.format, placement_points: [12,9,8,7,6,5,4,3,2,1], kill_points: 1, win_points: 3, map_win_points: 1, tie_breakers: ["kills", "wins"], is_default: count === 0 });
    await db.entities.ActivityLog.create({ admin_id: context.user.id, admin_name: context.user.full_name, action: "scoring_created", target_type: "ScoringConfig", target_id: record.id, details: data.name });
    return { id: record.id };
  });

export const deleteScoringProfile = createServerFn({ method: "POST" }).middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(100) }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") throw new Error("Administrators only.");
    const db = context.getBase44().asServiceRole;
    const config = await db.entities.ScoringConfig.get(data.id);
    const used = await db.entities.Tournament.count(config.is_default ? { game_slug: config.game_slug } : { scoring_config_id: config.id });
    if (used) throw new Error("This profile is used by tournaments. Change their scoring profile before deleting it.");
    await db.entities.ScoringConfig.delete(config.id);
    await db.entities.ActivityLog.create({ admin_id: context.user.id, admin_name: context.user.full_name, action: "scoring_deleted", target_type: "ScoringConfig", target_id: data.id, details: config.name });
    return { ok: true };
  });