import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Gamepad2 } from "lucide-react";
import GameCard from "@/components/games/GameCard";
import EmptyState from "@/components/common/EmptyState";
import { base44 } from "@/api/base44Client";
import useEntityPage from "@/hooks/useEntityPage";
import QueryFeedback from "@/components/common/QueryFeedback";
import LoadMore from "@/components/common/LoadMore";

export const Route = createFileRoute("/_authed/")({
  component: HomePage,
  head: () => ({ meta: [{ title: "Choose your game · High Tech Esports" }] }),
});

function HomePage() {
  const query = useEntityPage("Game", { is_active: { $ne: false } }, "sort_order", 12);
  const { data: totals } = useQuery({
    queryKey: ["home-tournament-counts"],
    queryFn: () => base44.entities.Tournament.aggregate({
      query: { published: true, status: { $in: ["upcoming", "live"] } },
      groupBy: "game_slug",
    }),
  });
  if (query.isPending || query.isError) return <QueryFeedback query={query} label="Loading games" />;
  const games = query.items;
  const counts = Object.fromEntries((totals?.rows || []).map((row) => [row.game_slug, row.count]));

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

      {games.length === 0 ? (
        <EmptyState
          icon={Gamepad2}
          title="No games listed"
          description="Games added from the admin panel appear here."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <GameCard key={game.id || game.slug} game={game} tournamentCount={counts[game.slug] || 0} />
          ))}
        </div>
      )}
      {games.length > 0 && <LoadMore query={query} />}
    </div>
  );
}