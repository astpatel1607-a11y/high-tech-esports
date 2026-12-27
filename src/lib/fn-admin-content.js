import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

function requireAdmin(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Administrators only."), { status: 403 });
  }
}

async function logAction(db, user, action, targetType, targetId, details) {
  await db.entities.ActivityLog.create({
    admin_id: user.id,
    admin_name: user.full_name || user.email,
    action,
    target_type: targetType,
    target_id: targetId || "",
    details: details || "",
  });
}

const toIso = (value) => (value ? new Date(value).toISOString() : "");

export const saveTournament = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      name: z.string().trim().min(3).max(80),
      gameSlug: z.string().trim().min(1).max(30),
      gameName: z.string().trim().max(40).optional().default(""),
      description: z.string().trim().max(1500).optional().default(""),
      bannerUrl: z.string().trim().max(500).optional().default(""),
      matchFormat: z.string().trim().max(80).optional().default(""),
      mapPool: z.string().trim().max(200).optional().default(""),
      rules: z.string().trim().max(4000).optional().default(""),
      entryFee: z.number().min(0).max(1000000).optional().default(0),
      prizePool: z.number().min(0).max(100000000).optional().default(0),
      totalSlots: z.number().int().min(1).max(200).optional().default(16),
      startTime: z.string().optional().default(""),
      registrationClosesAt: z.string().optional().default(""),
      roomRevealAt: z.string().optional().default(""),
      scoringConfigId: z.string().optional().default(""),
      status: z.enum(["upcoming", "live", "completed", "cancelled"]).optional().default("upcoming"),
      tieBreaker: z.string().trim().max(40).optional().default("total_points"),
      contactNote: z.string().trim().max(200).optional().default(""),
      published: z.boolean().optional().default(false),
      featured: z.boolean().optional().default(false),
      registrationOpen: z.boolean().optional().default(true),
      paymentRequired: z.boolean().optional().default(false),
    }),
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;

    const { items: games } = await db.entities.Game.filter({ slug: data.gameSlug }, { limit: 1 });
    const game = games[0];
    if (!game) throw new Error("Choose an existing game.");
    if (data.scoringConfigId) {
      const scoring = await db.entities.ScoringConfig.get(data.scoringConfigId);
      if (scoring.game_slug !== game.slug) throw new Error("Choose a scoring profile for the selected game.");
    }
    if (data.id) {
      const previous = await db.entities.Tournament.get(data.id);
      const registered = await db.entities.Registration.count({ tournament_id: data.id, status: { $in: ["pending", "approved"] } });
      if (registered > data.totalSlots) throw new Error("Total slots cannot be lower than current active registrations.");
      if (previous.game_slug !== data.gameSlug && (registered || await db.entities.Match.count({ tournament_id: data.id }))) throw new Error("The game cannot change after registrations or matches exist.");
    }
    if (data.startTime && data.registrationClosesAt && new Date(data.registrationClosesAt) > new Date(data.startTime)) throw new Error("Registration must close before the tournament starts.");
    const payload = {
      name: data.name,
      game_slug: game.slug,
      game_name: game.name,
      description: data.description,
      banner_url: data.bannerUrl || game.banner_url,
      match_format: data.matchFormat,
      map_pool: data.mapPool,
      rules: data.rules,
      entry_fee: data.entryFee,
      prize_pool: data.prizePool,
      total_slots: data.totalSlots,
      start_time: toIso(data.startTime),
      registration_closes_at: toIso(data.registrationClosesAt),
      room_reveal_at: toIso(data.roomRevealAt),
      scoring_config_id: data.scoringConfigId,
      status: data.status,
      tie_breaker: data.tieBreaker,
      contact_note: data.contactNote,
      published: data.published,
      featured: data.featured,
      registration_open: data.registrationOpen,
      payment_required: data.paymentRequired,
    };

    const tournament = data.id
      ? await db.entities.Tournament.update(data.id, payload)
      : await db.entities.Tournament.create({ ...payload, slots_booked: 0 });

    await logAction(
      db,
      context.user,
      data.id ? "tournament_updated" : "tournament_created",
      "Tournament",
      tournament.id,
      data.name,
    );

    return { id: tournament.id };
  });

export const setTournamentFlags = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      tournamentId: z.string().min(1),
      published: z.boolean().optional(),
      featured: z.boolean().optional(),
      registrationOpen: z.boolean().optional(),
      status: z.enum(["upcoming", "live", "completed", "cancelled"]).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;
    const patch = {};
    if (typeof data.published === "boolean") patch.published = data.published;
    if (typeof data.featured === "boolean") patch.featured = data.featured;
    if (typeof data.registrationOpen === "boolean") patch.registration_open = data.registrationOpen;
    if (data.status) patch.status = data.status;

    const tournament = await db.entities.Tournament.update(data.tournamentId, patch);
    await logAction(db, context.user, "tournament_flags", "Tournament", data.tournamentId, JSON.stringify(patch));
    return { id: tournament.id };
  });

export const deleteTournament = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ tournamentId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;

    await db.entities.MatchResult.deleteMany({ tournament_id: data.tournamentId });
    await db.entities.PlayerStat.deleteMany({ tournament_id: data.tournamentId });
    await db.entities.MatchRoom.deleteMany({ tournament_id: data.tournamentId });
    await db.entities.Match.deleteMany({ tournament_id: data.tournamentId });
    await db.entities.Payment.deleteMany({ tournament_id: data.tournamentId });
    await db.entities.Registration.deleteMany({ tournament_id: data.tournamentId });
    await db.entities.Tournament.delete(data.tournamentId);

    await logAction(db, context.user, "tournament_deleted", "Tournament", data.tournamentId, "");
    return { ok: true };
  });

export const saveAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      title: z.string().trim().min(3).max(80),
      body: z.string().trim().min(3).max(1500),
      type: z.enum(["general", "match", "room_details", "update"]).optional().default("general"),
      tournamentId: z.string().optional().default(""),
      pinned: z.boolean().optional().default(false),
      published: z.boolean().optional().default(true),
    }),
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;
    const payload = {
      title: data.title,
      body: data.body,
      type: data.type,
      tournament_id: data.tournamentId,
      pinned: data.pinned,
      published: data.published,
      author_name: context.user.full_name || context.user.email,
    };
    const record = data.id
      ? await db.entities.Announcement.update(data.id, payload)
      : await db.entities.Announcement.create(payload);

    await logAction(
      db,
      context.user,
      data.id ? "announcement_updated" : "announcement_created",
      "Announcement",
      record.id,
      data.title,
    );
    return { id: record.id };
  });

export const deleteAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ announcementId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;
    await db.entities.Announcement.delete(data.announcementId);
    await logAction(db, context.user, "announcement_deleted", "Announcement", data.announcementId, "");
    return { ok: true };
  });

export const saveScoringConfig = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().min(1),
      name: z.string().trim().min(3).max(80).optional(),
      placementPoints: z.array(z.number().min(0).max(1000)).max(64),
      killPoints: z.number().min(0).max(100),
      winPoints: z.number().min(0).max(100),
      mapWinPoints: z.number().min(0).max(100),
      notes: z.string().trim().max(400).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;
    await db.entities.ScoringConfig.update(data.id, {
      ...(data.name ? { name: data.name } : {}),
      placement_points: data.placementPoints,
      kill_points: data.killPoints,
      win_points: data.winPoints,
      map_win_points: data.mapWinPoints,
      notes: data.notes,
    });
    await logAction(db, context.user, "scoring_updated", "ScoringConfig", data.id, "");
    return { ok: true };
  });

export const saveGame = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      name: z.string().trim().min(2).max(40),
      slug: z.string().trim().min(2).max(30).regex(/^[a-z0-9-]+$/),
      shortName: z.string().trim().max(12).optional().default(""),
      format: z.enum(["battle_royale", "tactical_fps"]).optional().default("battle_royale"),
      tagline: z.string().trim().max(120).optional().default(""),
      bannerUrl: z.string().trim().max(500).optional().default(""),
      sortOrder: z.number().int().min(0).max(999).optional().default(0),
      isActive: z.boolean().optional().default(true),
    }),
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;

    const payload = {
      name: data.name,
      slug: data.slug,
      short_name: data.shortName,
      format: data.format,
      tagline: data.tagline,
      banner_url: data.bannerUrl,
      sort_order: data.sortOrder,
      is_active: data.isActive,
    };

    if (data.id) {
      const previous = await db.entities.Game.get(data.id);
      if (previous.slug !== data.slug) throw new Error("The game identifier cannot change. Edit its display name instead.");
    }
    const found = await db.entities.Game.filter({ slug: data.slug, ...(data.id ? { id: { $ne: data.id } } : {}) }, { limit: 1 });
    if (found.items.length) throw new Error("A game with this identifier already exists.");
    if (!data.bannerUrl) throw new Error("Add a game photo before saving.");

    const record = data.id
      ? await db.entities.Game.update(data.id, payload)
      : await db.entities.Game.create(payload);

    if (data.id) {
      let changed;
      do {
        changed = await db.entities.Tournament.updateMany(
          { game_slug: data.slug, game_name: { $ne: data.name } }, { $set: { game_name: data.name } },
        );
      } while (changed.has_more);
    }
    await logAction(db, context.user, data.id ? "game_updated" : "game_created", "Game", record.id, data.name);
    return { id: record.id };
  });

export const deleteGame = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ gameId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    requireAdmin(context);
    const db = context.getBase44().asServiceRole;

    const game = await db.entities.Game.get(data.gameId);
    const used = await db.entities.Tournament.filter({ game_slug: game.slug }, { limit: 1 });
    if ((used?.items || used || []).length > 0) {
      throw Object.assign(
        new Error("This game already has tournaments. Deactivate it instead of deleting."),
        { status: 400 },
      );
    }

    await db.entities.Game.delete(data.gameId);
    await logAction(db, context.user, "game_deleted", "Game", data.gameId, game.name);
    return { ok: true };
  });