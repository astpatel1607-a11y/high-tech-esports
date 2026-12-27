import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { useState } from "react";
import EmptyState, { LoadingBlock } from "@/components/common/EmptyState";
import TeamCard from "@/components/teams/TeamCard";
import { fetchGames, fetchPublishedResults, fetchTeams } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/teams/")({
  component: TeamsPage,
  head: () => ({ meta: [{ title: "Teams · High Tech Esports" }] }),
});

function TeamsPage() {
  const [game, setGame] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["teams-page"],
    queryFn: async () => {
      const [teams, results, games] = await Promise.all([fetchTeams(), fetchPublishedResults(), fetchGames()]);
      return { teams, results, games };
    },
  });

  if (isLoading || !data) return <LoadingBlock label="Loading teams" />;

  const { teams, results, games } = data;
  const points = results.reduce((acc, row) => {
    acc[row.team_id] = (acc[row.team_id] || 0) + Number(row.total_points || 0);
    return acc;
  }, {});
  const visible = teams
    .filter((team) => game === "all" || team.game_slug === game)
    .sort((a, b) => (points[b.id] || 0) - (points[a.id] || 0));
  const gameName = (slug) => games.find((row) => row.slug === slug)?.name || slug;

  return (
    <div className="animate-rise space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">Rosters</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold uppercase tracking-[0.06em] text-glow">Teams</h1>
        <p className="mt-1 text-sm text-muted-foreground">{teams.length} squads competing across the High Tech circuit.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setGame("all")}
          className={cn(
            "rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
            game === "all" ? "border-primary/40 bg-primary/10 text-primary" : "border-white/10 text-muted-foreground hover:text-foreground",
          )}
        >
          All games
        </button>
        {games.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => setGame(row.slug)}
            className={cn(
              "rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
              game === row.slug ? "border-primary/40 bg-primary/10 text-primary" : "border-white/10 text-muted-foreground hover:text-foreground",
            )}
          >
            {row.name}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={Users} title="No teams yet" description="Teams appear here as soon as captains register for a tournament." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((team) => (
            <TeamCard key={team.id} team={team} points={points[team.id] || 0} gameName={gameName(team.game_slug)} />
          ))}
        </div>
      )}
    </div>
  );
}