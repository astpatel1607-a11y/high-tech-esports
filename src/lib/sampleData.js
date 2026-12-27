// TEMPORARY placeholder data for the first render pass.
// Every value here is replaced by live database records in the wiring step.

export const SAMPLE_GAMES = [
  { id: "g-bgmi", name: "BGMI", slug: "bgmi", format: "battle_royale", activeTournaments: 4 },
  { id: "g-ff", name: "Free Fire MAX", slug: "free-fire-max", format: "battle_royale", activeTournaments: 3 },
  { id: "g-val", name: "Valorant", slug: "valorant", format: "tactical_fps", activeTournaments: 2 },
];

export const SAMPLE_TOURNAMENTS = [
  {
    id: "t1",
    name: "Cyber Siege Invitational",
    game_name: "BGMI",
    game_slug: "bgmi",
    start_time: "2026-12-28T14:30:00.000Z",
    prize_pool: 50000,
    entry_fee: 299,
    total_slots: 25,
    slots_booked: 19,
    status: "upcoming",
    format: "Squad · 4v4v4",
    featured: true,
  },
  {
    id: "t2",
    name: "Neon Rift Clash",
    game_name: "Valorant",
    game_slug: "valorant",
    start_time: "2026-12-27T12:00:00.000Z",
    prize_pool: 30000,
    entry_fee: 249,
    total_slots: 16,
    slots_booked: 16,
    status: "live",
    format: "5v5 · Bo3",
    featured: true,
  },
  {
    id: "t3",
    name: "Midnight Booyah Cup",
    game_name: "Free Fire MAX",
    game_slug: "free-fire-max",
    start_time: "2026-12-29T15:00:00.000Z",
    prize_pool: 25000,
    entry_fee: 149,
    total_slots: 24,
    slots_booked: 11,
    status: "upcoming",
    format: "Squad · 4v4v4",
    featured: false,
  },
  {
    id: "t4",
    name: "Apex Protocol Series",
    game_name: "BGMI",
    game_slug: "bgmi",
    start_time: "2026-12-26T13:00:00.000Z",
    prize_pool: 40000,
    entry_fee: 199,
    total_slots: 25,
    slots_booked: 25,
    status: "completed",
    format: "Squad · 4v4v4",
    featured: false,
  },
];

export const SAMPLE_TEAMS = [
  { id: "tm1", name: "Nova Syndicate", tag: "NOVA", points: 248, wins: 4, game: "BGMI" },
  { id: "tm2", name: "Void Reapers", tag: "VOID", points: 231, wins: 3, game: "Valorant" },
  { id: "tm3", name: "Ion Strikers", tag: "ION", points: 219, wins: 3, game: "BGMI" },
  { id: "tm4", name: "Rift Legion", tag: "RIFT", points: 204, wins: 2, game: "Free Fire MAX" },
  { id: "tm5", name: "Pulse Titans", tag: "PULSE", points: 198, wins: 2, game: "Valorant" },
];

export const SAMPLE_PLAYERS = [
  { id: "p1", name: "SHADOW", team: "Nova Syndicate", kills: 148, mvps: 6, game: "BGMI" },
  { id: "p2", name: "VYPER", team: "Void Reapers", kills: 141, mvps: 5, game: "Valorant" },
  { id: "p3", name: "BLAZE", team: "Ion Strikers", kills: 133, mvps: 4, game: "BGMI" },
  { id: "p4", name: "NEON", team: "Rift Legion", kills: 126, mvps: 4, game: "Free Fire MAX" },
  { id: "p5", name: "KRONOS", team: "Pulse Titans", kills: 119, mvps: 3, game: "Valorant" },
];

export const SAMPLE_ANNOUNCEMENTS = [
  {
    id: "a1",
    title: "Cyber Siege room IDs drop 30 minutes before start",
    body: "Approved captains will see the room credentials inside the match room page.",
    type: "room_details",
    created_date: "2026-12-27T10:20:00.000Z",
  },
  {
    id: "a2",
    title: "FFI scoring profile now live for BGMI",
    body: "Placement points and one point per kill are applied automatically to every verified result.",
    type: "update",
    created_date: "2026-12-26T17:00:00.000Z",
  },
  {
    id: "a3",
    title: "Slot booking closes 2 hours before each match",
    body: "Late entries are not accepted. Cancel early if your roster cannot make it.",
    type: "general",
    created_date: "2026-12-25T09:15:00.000Z",
  },
];