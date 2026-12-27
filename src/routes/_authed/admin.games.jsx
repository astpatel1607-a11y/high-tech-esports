import { createFileRoute } from "@tanstack/react-router";
import { Gamepad2 } from "lucide-react";
import useEntityPage from "@/hooks/useEntityPage";
import GameForm from "@/components/admin/GameForm";
import GameAdminRow from "@/components/admin/GameAdminRow";
import Panel from "@/components/common/Panel";
import EmptyState from "@/components/common/EmptyState";
import QueryFeedback from "@/components/common/QueryFeedback";
import LoadMore from "@/components/common/LoadMore";

export const Route = createFileRoute("/_authed/admin/games")({
  component: AdminGames,
  head: () => ({ meta: [{ title: "Manage games · High Tech Esports" }] }),
});

function AdminGames() {
  const query = useEntityPage("Game", {}, "sort_order");
  if (query.isPending || query.isError) return <QueryFeedback query={query} label="Loading games" />;
  return <div className="space-y-4">
    <div className="flex items-center justify-between gap-3"><p className="text-sm text-muted-foreground">Manage game photos, names, order and visibility.</p><GameForm /></div>
    {query.items.length === 0 ? <EmptyState icon={Gamepad2} title="No games yet" description="Add a game and photo to show it on the front page." /> :
      <Panel className="divide-y divide-border p-2">{query.items.map((game) => <GameAdminRow key={game.id} game={game} />)}</Panel>}
    <LoadMore query={query} />
  </div>;
}