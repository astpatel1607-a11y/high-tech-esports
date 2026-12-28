import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const isSuspended = (user) => Boolean(user?.suspended ?? user?.data?.suspended);

async function notifyUser(db, userId, title, message, type, link) {
  if (!userId) return;
  await db.entities.Notification.create({ user_id: userId, title, message, type, link, is_read: false });
}

const normalizeUtr = (value) => String(value || "").replace(/\s+/g, "").toUpperCase();

async function assertUtrUnused(db, utr) {
  const normalized = normalizeUtr(utr);
  if (!normalized) return "";
  const { items } = await db.entities.Payment.filter({ utr: normalized }, { limit: 1 });
  if (items.length) {
    throw new Error("This UTR has already been submitted. Enter the transaction ID of your own payment.");
  }
  return normalized;
}

const memberSchema = z.object({
  name: z.string().trim().min(1).max(40),
  ign: z.string().trim().min(1).max(24),
  game_id: z.string().trim().min(1).max(24),
});

export const registerForTournament = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      tournamentId: z.string().min(1),
      teamName: z.string().trim().min(2).max(40),
      teamTag: z.string().trim().max(6).optional().default(""),
      captainIgn: z.string().trim().min(2).max(24),
      captainGameId: z.string().trim().min(2).max(24),
      logoUrl: z.string().trim().min(1).max(500),
      members: z.array(memberSchema).min(1).max(6),
      utr: z.string().trim().max(40).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const user = context.user;
    if (isSuspended(user)) throw new Error("Your account is suspended. Contact an administrator.");

    const db = context.getBase44().asServiceRole;
    const caller = context.getBase44();

    const tournament = await db.entities.Tournament.get(data.tournamentId);
    if (!tournament) throw new Error("This tournament no longer exists.");
    if (!tournament.published) throw new Error("This tournament is not open for registration.");
    if (!tournament.registration_open) throw new Error("Registration is closed for this tournament.");
    if (["completed", "cancelled"].includes(tournament.status)) throw new Error("This tournament has ended.");
    if (tournament.registration_closes_at && new Date(tournament.registration_closes_at).getTime() < Date.now()) {
      throw new Error("Registration has closed for this tournament.");
    }

    const { items: active } = await db.entities.Registration.filter(
      { tournament_id: tournament.id, status: { $in: ["pending", "approved"] } },
      { sort: "slot_number", limit: 200 },
    );

    if (active.some((row) => row.captain_user_id === user.id || row.created_by_id === user.id)) {
      throw new Error("You already have a team registered in this tournament.");
    }
    if (
      active.some((row) => String(row.team_name || "").trim().toLowerCase() === data.teamName.toLowerCase())
    ) {
      throw new Error("That team name is already registered in this tournament.");
    }

    const totalSlots = Number(tournament.total_slots || 0);
    if (totalSlots > 0 && active.length >= totalSlots) throw new Error("All slots are booked for this tournament.");

    const usedSlots = new Set(active.map((row) => Number(row.slot_number)).filter(Boolean));
    let slot = 1;
    while (usedSlots.has(slot)) slot += 1;

    const roster = [
      {
        name: data.captainIgn,
        ign: data.captainIgn,
        game_id: data.captainGameId,
        is_captain: true,
        user_id: user.id,
      },
      ...data.members.map((member) => ({ ...member, is_captain: false })),
    ];

    const entryFee = Number(tournament.entry_fee || 0);
    const utr = entryFee > 0 && data.utr ? await assertUtrUnused(db, data.utr) : "";

    const team = await caller.entities.Team.create({
      name: data.teamName,
      tag: (data.teamTag || data.teamName.slice(0, 4)).toUpperCase(),
      game_slug: tournament.game_slug,
      logo_url: data.logoUrl,
      captain_user_id: user.id,
      captain_name: user.full_name || user.email,
      members: roster,
      status: "active",
    });

    const registration = await caller.entities.Registration.create({
      tournament_id: tournament.id,
      tournament_name: tournament.name,
      game_slug: tournament.game_slug,
      team_id: team.id,
      team_name: data.teamName,
      team_tag: team.tag,
      captain_user_id: user.id,
      captain_name: user.full_name || user.email,
      captain_ign: data.captainIgn,
      captain_game_id: data.captainGameId,
      members: roster,
      slot_number: slot,
      entry_fee: entryFee,
      status: "pending",
      payment_status: entryFee > 0 ? "pending" : "not_required",
    });

    await db.entities.Tournament.update(tournament.id, { slots_booked: active.length + 1 });

    if (entryFee > 0 && utr) {
      await caller.entities.Payment.create({
        registration_id: registration.id,
        tournament_id: tournament.id,
        tournament_name: tournament.name,
        team_name: data.teamName,
        user_id: user.id,
        user_name: user.full_name || user.email,
        amount: entryFee,
        utr,
        status: "pending",
      });
    }

    await notifyUser(
      db,
      user.id,
      "Registration submitted",
      `${data.teamName} is registered for ${tournament.name}. Slot #${slot} is reserved until an admin approves your team.`,
      "registration",
      `/tournaments/${tournament.id}`,
    );

    return {
      registrationId: registration.id,
      teamId: team.id,
      slotNumber: slot,
      paymentRequired: entryFee > 0,
    };
  });

export const cancelRegistration = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ registrationId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const user = context.user;
    const db = context.getBase44().asServiceRole;
    const registration = await db.entities.Registration.get(data.registrationId);
    if (!registration) throw new Error("Registration not found.");

    const isOwner =
      registration.created_by_id === user.id || registration.captain_user_id === user.id;
    if (!isOwner && user.role !== "admin") throw new Error("You can only cancel your own registration.");
    if (["cancelled", "rejected"].includes(registration.status)) {
      throw new Error("This registration is already closed.");
    }

    await db.entities.Registration.update(registration.id, { status: "cancelled" });

    const tournament = await db.entities.Tournament.get(registration.tournament_id).catch(() => null);
    if (tournament) {
      const { items: active } = await db.entities.Registration.filter(
        { tournament_id: tournament.id, status: { $in: ["pending", "approved"] } },
        { limit: 200 },
      );
      await db.entities.Tournament.update(tournament.id, { slots_booked: active.length });
    }

    await notifyUser(
      db,
      registration.captain_user_id || registration.created_by_id,
      "Registration cancelled",
      `${registration.team_name} is no longer registered for ${registration.tournament_name}.`,
      "registration",
      `/tournaments/${registration.tournament_id}`,
    );

    return { ok: true };
  });

export const submitPayment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      registrationId: z.string().min(1),
      utr: z.string().trim().min(4).max(40),
      note: z.string().trim().max(200).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const user = context.user;
    const db = context.getBase44().asServiceRole;
    const caller = context.getBase44();
    const registration = await db.entities.Registration.get(data.registrationId);
    if (!registration) throw new Error("Registration not found.");
    if (registration.captain_user_id !== user.id && registration.created_by_id !== user.id) {
      throw new Error("You can only pay for your own registration.");
    }
    if (registration.payment_status === "approved") throw new Error("This entry fee is already approved.");

    const { items: openPayments } = await db.entities.Payment.filter(
      { registration_id: registration.id, status: "pending" },
      { limit: 1 },
    );
    if (openPayments.length) {
      throw new Error("You already submitted a UTR for this entry fee. Wait for admin verification.");
    }

    const utr = await assertUtrUnused(db, data.utr);

    const payment = await caller.entities.Payment.create({
      registration_id: registration.id,
      tournament_id: registration.tournament_id,
      tournament_name: registration.tournament_name,
      team_name: registration.team_name,
      user_id: user.id,
      user_name: user.full_name || user.email,
      amount: Number(registration.entry_fee || 0),
      utr,
      note: data.note,
      status: "pending",
    });

    await db.entities.Registration.update(registration.id, { payment_status: "pending" });

    await notifyUser(
      db,
      user.id,
      "Payment submitted",
      `We received your UTR for ${registration.tournament_name}. An admin will verify it shortly.`,
      "payment",
      "/profile",
    );

    return { paymentId: payment.id };
  });

export const getTournamentRoster = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ tournamentId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const db = context.getBase44().asServiceRole;
    const { items } = await db.entities.Registration.filter(
      { tournament_id: data.tournamentId, status: { $in: ["pending", "approved"] } },
      { sort: "slot_number", limit: 200 },
    );

    return items.map((row) => ({
      id: row.id,
      team_id: row.team_id,
      team_name: row.team_name,
      team_tag: row.team_tag,
      slot_number: row.slot_number,
      status: row.status,
      captain_ign: row.captain_ign,
      members: (row.members || []).map((member) => ({
        name: member.name,
        ign: member.ign,
        is_captain: Boolean(member.is_captain),
      })),
    }));
  });

export const getRoomCredentials = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ matchId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const user = context.user;
    const db = context.getBase44().asServiceRole;

    const match = await db.entities.Match.get(data.matchId).catch(() => null);
    if (!match) return { unlocked: false, reason: "Match not found." };

    const { items: rooms } = await db.entities.MatchRoom.filter(
      { match_id: match.id },
      { limit: 1 },
    );
    const room = rooms[0];
    if (!room || !room.room_id) {
      return { unlocked: false, reason: "Room details have not been published yet." };
    }

    const revealAt = room.reveal_at || null;
    const revealed = !revealAt || new Date(revealAt).getTime() <= Date.now();
    if (!revealed) {
      return { unlocked: false, reveal_at: revealAt, reason: "Room details unlock closer to match time." };
    }

    if (user.role !== "admin") {
      const { items: registrations } = await db.entities.Registration.filter(
        {
          tournament_id: match.tournament_id,
          status: "approved",
          $or: [{ captain_user_id: user.id }, { created_by_id: user.id }],
        },
        { limit: 1 },
      );
      if (!registrations.length) {
        return { unlocked: false, reason: "Only approved team captains can see the room credentials." };
      }
    }

    return {
      unlocked: true,
      room_id: room.room_id,
      room_password: room.room_password || "",
      reveal_at: revealAt,
    };
  });

export const getTeamHistory = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ teamId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const db = context.getBase44().asServiceRole;
    const { items: registrations } = await db.entities.Registration.filter(
      { team_id: data.teamId },
      { sort: "-created_date", limit: 50 },
    );
    const { items: results } = await db.entities.MatchResult.filter(
      { team_id: data.teamId, published: true },
      { sort: "-created_date", limit: 100 },
    );

    return {
      history: registrations.map((row) => ({
        id: row.id,
        tournament_id: row.tournament_id,
        tournament_name: row.tournament_name,
        game_slug: row.game_slug,
        status: row.status,
        slot_number: row.slot_number,
        created_date: row.created_date,
      })),
      results: results.map((row) => ({
        id: row.id,
        match_id: row.match_id,
        tournament_id: row.tournament_id,
        game_slug: row.game_slug,
        match_number: row.match_number,
        placement: row.placement,
        kills: row.kills,
        booyah: row.booyah,
        map_wins: row.map_wins,
        series_won: row.series_won,
        total_points: row.total_points,
      })),
    };
  });