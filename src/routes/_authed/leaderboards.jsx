import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import Panel from "@/components/common/Panel";
import SectionHeader from "@/components/common/SectionHeader";
import { LoadingBlock } from "@/components/common/EmptyState";
import PlayerTable from "@/components/leaderboards/PlayerTable";
import StandingsTable from "@/components/standings/StandingsTable";
import { buildPlayerLeaderboard } from "@/lib/scoring";
import {
  fetchConfigs,
  fetchGames,
  fetchPublishedResults,
  fetchPublishedStats,
  gameFormat,
  standingsForGame,
} from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/leaderboards")({
  validateSearch: (search) => ({
    game: typeof search.game === "string" && search.game ? search.game : undefined,
    board: ["teams", "players", "mvp"].includes(search.board) ? search.board : undefined,
  }),
  component: LeaderboardsPage,
  head: () => ({ meta: [{ title: "Leaderboards · High Tech Esports" }] }),
});

const BOARDS = [
  { key: "teams", label: "Teams" },
  { key: "players", label: "Players" },
  { key: "mvp", label: "MVP" },
];

function LeaderboardsPage() {
  const search = Route.useSearch();
  const board = search.board || "teams";

  const { data, isLoading } = useQuery({
    queryKey: ["leaderboards"],
    queryFn: async () => {
      const [games, configs, results, stats] = await Promise.all([
        fetchGames(),
        fetchConfigs(),
        fetchPublishedResults(),
        fetchPublishedStats(),
      ]);
      return { games, configs, results, stats };
    },
  });

  if (isLoading || !data) return <LoadingBlock label="Calculating standings" />;

  const { games, configs, results, stats } = data;
  const activeGame = search.game || games[0]?.slug;
  const game = games.find((row) => row.slug === activeGame);
  const type = gameFormat(games, activeGame);

  const teamRows = standingsForGame({ results, games, configs, gameSlug: activeGame });
  const playerRows = buildPlayerLeaderboard(stats.filter((row) => row.game_slug === activeGame));
  const mvpRows = [...playerRows].sort((a, b) => b.mvps - a.mvps || b.kills - a.kills).map((row, index) => ({ ...row, rank: index + 1 }));

  return (
    <div className="animate-rise space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">Rankings</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold uppercase tracking-[0.06em] text-glow">Leaderboards</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every rank is calculated live from published match results.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {games.map((row) => (
          <Link
            key={row.id}
            to="/leaderboards"
            search={{ game: row.slug, board }}
            className={cn(
              "rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
              row.slug === activeGame
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-white/10 text-muted-foreground hover:text-foreground",
            )}
          >
            {row.name}
          </Link>
        ))}
      </div>

      <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
        {BOARDS.map((row) => (
          <Link
            key={row.key}
            to="/leaderboards"
            search={{ game: activeGame, board: row.key }}
            className={cn(
              "rounded-lg px-3 py-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.12em] transition-colors",
              board === row.key ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {row.label}
          </Link>
        ))}
      </div>

      <Panel className="p-3">
        <SectionHeader
          title={board === "teams" ? "Team standings" : board === "players" ? "Top fraggers" : "MVP rankings"}
          subtitle={game ? `${game.name} · ${game.tagline || "season ladder"}` : "Season ladder"}
        />
        {board === "teams" && <StandingsTable rows={teamRows} type={type} />}
        {board === "players" && <PlayerTable rows={playerRows} />}
        {board === "mvp" && <PlayerTable rows={mvpRows} />}
      </Panel>
    </div>
  );
}