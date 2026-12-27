import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import useEntityPage from "@/hooks/useEntityPage";
import { fetchGames } from "@/lib/queries";
import QueryFeedback from "@/components/common/QueryFeedback";
import LoadMore from "@/components/common/LoadMore";
import EmptyState from "@/components/common/EmptyState";
import ScoringConfigCard from "@/components/admin/ScoringConfigCard";
import CreateScoringProfile from "@/components/admin/CreateScoringProfile";

export const Route = createFileRoute("/_authed/admin/scoring")({
  component: AdminScoring,
  head: () => ({ meta: [{ title: "Manage scoring · High Tech Esports" }] }),
});

function AdminScoring() {
  const query = useEntityPage("ScoringConfig");
  const games = useQuery({ queryKey: ["admin-game-options"], queryFn: fetchGames });
  if (query.isPending || query.isError) return <QueryFeedback query={query} label="Loading scoring profiles" />;
  if (games.isPending || games.isError) return <QueryFeedback query={games} label="Loading games" />;
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">Configure placement, kills, series wins and map points.</p><CreateScoringProfile games={games.data} /></div>
    {!query.items.length && <EmptyState title="No scoring profiles" description="Create one for a game to configure its scoring." />}
    {query.items.map((config) => <ScoringConfigCard key={config.id} config={config} gameName={games.data.find((game) => game.slug === config.game_slug)?.name} />)}
    <LoadMore query={query} />
  </div>;
}