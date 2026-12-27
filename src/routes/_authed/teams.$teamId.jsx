import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Crosshair, Swords, Trophy, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import SectionHeader from "@/components/common/SectionHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { LoadingBlock } from "@/components/common/EmptyState";
import { formatSlotDate } from "@/lib/brand";
import { getTeamHistory } from "@/lib/fn-players";
import { configForGame, fetchConfigs, fetchGames, gameFormat } from "@/lib/queries";
import { buildTeamSummary } from "@/lib/scoring";

export const Route = createFileRoute("/_authed/teams/$teamId")({
  component: TeamProfilePage,
});

function TeamProfilePage() {
  const { teamId } = Route.useParams();
  const historyFn = useServerFn(getTeamHistory);

  const { data, isLoading } = useQuery({
    queryKey: ["team", teamId],
    queryFn: async () => {
      const team = await base44.entities.Team.get(teamId);
      const [history, configs, games] = await Promise.all([historyFn({ data: { teamId } }), fetchConfigs(), fetchGames()]);
      return { team, ...history, configs, games };
    },
  });

  if (isLoading || !data) return <LoadingBlock label="Loading team" />;

  const { team, history, results, configs, games } = data;
  const config = configForGame(configs, team.game_slug);
  const type = gameFormat(games, team.game_slug);
  const summary = buildTeamSummary(results, config, type);
  const gameName = games.find((row) => row.slug === team.game_slug)?.name || team.game_slug;
  const members = team.members || [];

  return (
    <div className="animate-rise space-y-6">
      <Link
        to="/teams"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All teams
      </Link>

      <Panel glow className="p-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 font-heading text-lg font-extrabold text-primary">
            {team.tag || team.name?.slice(0, 3).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-heading text-xl font-extrabold uppercase tracking-[0.05em] text-glow sm:text-2xl">{team.name}</h1>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {gameName} · Captain {team.captain_name || "TBA"}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: "Matches", value: summary.matches, icon: Swords },
              { label: "Wins", value: summary.wins, icon: Trophy },
              { label: "Kills", value: summary.kills, icon: Crosshair },
              { label: "Points", value: summary.total_points, icon: Trophy },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 text-center">
                <Icon className="mx-auto h-3.5 w-3.5 text-primary/70" />
                <p className="mt-1 font-heading text-base font-bold text-foreground">{value}</p>
                <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-1">
          <SectionHeader title="Roster" subtitle={`${members.length} players`} />
          <Panel className="divide-y divide-white/5 p-2">
            {members.length === 0 && <p className="px-3 py-5 text-sm text-muted-foreground">Roster not published.</p>}
            {members.map((member, index) => (
              <div key={`${member.ign}-${index}`} className="flex items-center gap-3 px-2.5 py-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 font-heading text-[10px] font-bold text-muted-foreground">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
                    {member.ign || member.name}
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    {member.is_captain ? "Captain" : "Player"}
                  </p>
                </div>
                <Users className="h-3.5 w-3.5 text-muted-foreground/50" />
              </div>
            ))}
          </Panel>
        </section>

        <section className="lg:col-span-2">
          <SectionHeader title="Tournament history" subtitle="Every event this roster entered" />
          <Panel className="divide-y divide-white/5 p-2">
            {history.length === 0 && <p className="px-3 py-5 text-sm text-muted-foreground">No tournament entries yet.</p>}
            {history.map((row) => (
              <Link
                key={row.id}
                to="/tournaments/$tournamentId"
                params={{ tournamentId: row.tournament_id }}
                className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="truncate font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
                    {row.tournament_name}
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    Slot #{row.slot_number || "–"} · {formatSlotDate(row.created_date)}
                  </p>
                </div>
                <StatusBadge status={row.status} />
              </Link>
            ))}
          </Panel>

          <div className="mt-6">
            <SectionHeader title="Verified results" subtitle="Published match performances" />
            <Panel className="divide-y divide-white/5 p-2">
              {results.length === 0 && <p className="px-3 py-5 text-sm text-muted-foreground">No published results yet.</p>}
              {results.map((row) => (
                <Link
                  key={row.id}
                  to="/matches/$matchId"
                  params={{ matchId: row.match_id }}
                  className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-white/5"
                >
                  <div>
                    <p className="font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
                      Match {row.match_number}
                      {row.booyah ? " · Booyah" : row.series_won ? " · Series win" : ""}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                      {type === "tactical_fps"
                        ? `${row.map_wins || 0} maps won`
                        : `Placement ${row.placement || "–"} · ${row.kills || 0} kills`}
                    </p>
                  </div>
                  <span className="font-heading text-sm font-bold text-primary">{row.total_points} pts</span>
                </Link>
              ))}
            </Panel>
          </div>
        </section>
      </div>
    </div>
  );
}