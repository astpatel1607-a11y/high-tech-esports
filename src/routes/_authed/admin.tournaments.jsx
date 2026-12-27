import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Trophy } from "lucide-react";
import useEntityPage from "@/hooks/useEntityPage";
import Panel from "@/components/common/Panel";
import EmptyState from "@/components/common/EmptyState";
import QueryFeedback from "@/components/common/QueryFeedback";
import LoadMore from "@/components/common/LoadMore";
import StatusFilter from "@/components/admin/StatusFilter";
import TournamentForm from "@/components/admin/TournamentForm";
import TournamentAdminRow from "@/components/admin/TournamentAdminRow";
import { fetchConfigs, fetchGames } from "@/lib/queries";

export const Route = createFileRoute("/_authed/admin/tournaments")({
  component: AdminTournaments,
  head: () => ({ meta: [{ title: "Manage tournaments · High Tech Esports" }] }),
});

function AdminTournaments() {
  const [status, setStatus] = useState("all");
  const query = useEntityPage("Tournament", status === "all" ? {} : { status });
  const choices = useQuery({ queryKey: ["admin-tournament-choices"], queryFn: async () => {
    const [games, configs] = await Promise.all([fetchGames(), fetchConfigs()]); return { games, configs };
  } });
  if (query.isPending || query.isError) return <QueryFeedback query={query} label="Loading tournaments" />;
  if (choices.isPending || choices.isError) return <QueryFeedback query={choices} label="Loading games" />;
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><StatusFilter options={["all", "upcoming", "live", "completed", "cancelled"]} value={status} onChange={setStatus} /><TournamentForm {...choices.data} /></div>
    {!query.items.length ? <EmptyState icon={Trophy} title="No tournaments here" description="Create one to open registrations for a game." /> :
      <Panel className="divide-y divide-border p-2">{query.items.map((tournament) => <TournamentAdminRow key={tournament.id} tournament={tournament} {...choices.data} />)}</Panel>}
    <LoadMore query={query} />
  </div>;
}