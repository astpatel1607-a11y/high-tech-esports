import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import GameCard from "@/components/games/GameCard";
import { LoadingBlock } from "@/components/common/EmptyState";
import { fetchGames, fetchTournaments } from "@/lib/queries";

export const Route = createFileRoute("/_authed/")({
  component: HomePage,
  head: () => ({ meta: [{ title: "Choose your game · High Tech Esports" }] }),
});

function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ["home-games"],
    queryFn: async () => {
      const [games, tournaments] = await Promise.all([fetchGames(), fetchTournaments()]);
      return { games, tournaments };
    },
  });

  if (isLoading || !data) return <LoadingBlock label="Loading games" />;

  const counts = data.games.reduce((acc, game) => {
    acc[game.slug] = data.tournaments.filter(
      (row) => row.game_slug === game.slug && row.status !== "completed",
    ).length;
    return acc;
  }, {});

  return (
    <div className="animate-rise space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">Pick your title</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold uppercase tracking-[0.06em] text-glow">
          Choose your game
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tap a game to see its live and upcoming tournaments.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.games.map((game) => (
          <GameCard key={game.id || game.slug} game={game} tournamentCount={counts[game.slug] || 0} />
        ))}
      </div>
    </div>
  );
}