import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Copy, KeyRound, Lock, Megaphone, Radio, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import SectionHeader from "@/components/common/SectionHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { LoadingBlock } from "@/components/common/EmptyState";
import Countdown from "@/components/tournaments/Countdown";
import StandingsTable from "@/components/standings/StandingsTable";
import { formatSlotDate } from "@/lib/brand";
import { getRoomCredentials, getTournamentRoster } from "@/lib/fn-players";
import { configForGame, fetchConfigs, fetchGames, gameFormat } from "@/lib/queries";
import { buildStandings } from "@/lib/scoring";

export const Route = createFileRoute("/_authed/matches/$matchId")({
  component: MatchRoomPage,
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);

function CredentialRow({ label, value }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Copy is blocked by this browser. Select the text manually.");
    }
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-2">
      <div className="min-w-0">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
        <p className="truncate font-heading text-sm font-bold tracking-[0.08em] text-foreground">{value || "—"}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className="rounded-lg border border-primary/25 p-1.5 text-primary transition-colors hover:bg-primary/10"
      >
        <Copy className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function MatchRoomPage() {
  const { matchId } = Route.useParams();
  const rosterFn = useServerFn(getTournamentRoster);
  const roomFn = useServerFn(getRoomCredentials);

  const { data, isLoading } = useQuery({
    queryKey: ["match-room", matchId],
    queryFn: async () => {
      const match = await base44.entities.Match.get(matchId);
      const [tournament, roster, room, announcements, results, configs, games] = await Promise.all([
        base44.entities.Tournament.get(match.tournament_id).catch(() => null),
        rosterFn({ data: { tournamentId: match.tournament_id } }),
        roomFn({ data: { matchId } }),
        base44.entities.Announcement.filter(
          { published: true, tournament_id: match.tournament_id },
          { sort: "-created_date", limit: 5 },
        ).then(asArray),
        base44.entities.MatchResult.filter({ match_id: matchId, published: true }, { limit: 50 }).then(asArray),
        fetchConfigs(),
        fetchGames(),
      ]);
      return { match, tournament, roster, room, announcements, results, configs, games };
    },
  });

  if (isLoading || !data) return <LoadingBlock label="Opening match room" />;

  const { match, tournament, roster, room, announcements, results, configs, games } = data;
  const config = tournament
    ? tournament.scoring_config_id
      ? configs.find((row) => row.id === tournament.scoring_config_id)
      : configForGame(configs, tournament.game_slug)
    : null;
  const type = tournament ? gameFormat(games, tournament.game_slug) : "battle_royale";
  const standings = buildStandings({ results, config, type, tieBreakers: config?.tie_breakers });

  return (
    <div className="animate-rise space-y-6">
      <Link
        to="/tournaments/$tournamentId"
        params={{ tournamentId: match.tournament_id }}
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {tournament?.name || "Tournament"}
      </Link>

      <Panel glow className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <StatusBadge status={match.status} />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {tournament?.game_name || match.game_slug}
              </span>
            </div>
            <h1 className="mt-2 font-heading text-xl font-extrabold uppercase tracking-[0.05em] text-glow sm:text-2xl">
              Match {match.match_number} · {match.map || "Map TBA"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{formatSlotDate(match.scheduled_time)}</p>
          </div>
          <Countdown target={match.scheduled_time} />
        </div>
        {match.notes && <p className="mt-3 rounded-lg border border-white/10 bg-white/[0.03] p-2.5 text-[11px] text-muted-foreground">{match.notes}</p>}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="p-4 lg:col-span-1">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
            <KeyRound className="h-3.5 w-3.5" /> Room credentials
          </p>
          {room.unlocked ? (
            <div className="mt-3 space-y-2">
              <CredentialRow label="Room ID" value={room.room_id} />
              <CredentialRow label="Password" value={room.room_password} />
              <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-emerald-300">
                <ShieldCheck className="h-3 w-3" /> Visible to approved captains only
              </p>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              <div className="flex items-start gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-[11px] leading-relaxed text-muted-foreground">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" />
                {room.reason || "Room details are not available yet."}
              </div>
              {room.reveal_at && (
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
                  Unlocks {formatSlotDate(room.reveal_at)}
                </p>
              )}
            </div>
          )}
        </Panel>

        <Panel className="p-4 lg:col-span-2">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <Users className="h-3.5 w-3.5 text-primary/70" /> Registered teams ({roster.length})
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {roster.length === 0 && <p className="text-[11px] text-muted-foreground">No teams registered yet.</p>}
            {roster.map((team) => (
              <div key={team.id} className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md border border-primary/25 bg-primary/10 font-heading text-[10px] font-bold text-primary">
                  {team.slot_number || "–"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
                    {team.team_name}
                  </p>
                  <p className="truncate font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                    {team.captain_ign}
                  </p>
                </div>
                <StatusBadge status={team.status} />
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <section>
        <SectionHeader title="Match standings" subtitle={match.results_published ? "Verified and published" : "Results not published yet"} />
        <Panel className="p-3">
          {match.results_published ? (
            <StandingsTable rows={standings} type={type} />
          ) : (
            <div className="flex items-center gap-2 px-2 py-6 text-sm text-muted-foreground">
              <Radio className="h-4 w-4 animate-pulse-glow text-red-400" />
              The admin team is still verifying this match.
            </div>
          )}
        </Panel>
      </section>

      <section>
        <SectionHeader title="Live announcements" subtitle="Straight from the admin desk" />
        <Panel className="divide-y divide-white/5 p-2">
          {announcements.length === 0 && (
            <p className="px-3 py-5 text-center text-sm text-muted-foreground">No announcements for this tournament yet.</p>
          )}
          {announcements.map((item) => (
            <div key={item.id} className="flex gap-2.5 px-2 py-2.5">
              <Megaphone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <div>
                <p className="text-[12px] font-semibold text-foreground">{item.title}</p>
                <p className="text-[11px] text-muted-foreground">{item.body}</p>
              </div>
            </div>
          ))}
        </Panel>
      </section>
    </div>
  );
}