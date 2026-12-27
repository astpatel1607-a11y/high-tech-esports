import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import useEntityPage from "@/hooks/useEntityPage";
import { fetchAllTournaments } from "@/lib/queries";
import Panel from "@/components/common/Panel";
import EmptyState from "@/components/common/EmptyState";
import QueryFeedback from "@/components/common/QueryFeedback";
import LoadMore from "@/components/common/LoadMore";
import RegistrationRow from "@/components/admin/RegistrationRow";
import StatusFilter from "@/components/admin/StatusFilter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/admin/registrations")({
  component: AdminRegistrations,
  head: () => ({ meta: [{ title: "Review registrations · High Tech Esports" }] }),
});

function AdminRegistrations() {
  const [status, setStatus] = useState("pending");
  const [tournamentId, setTournamentId] = useState("all");
  const query = useEntityPage("Registration", { ...(status !== "all" ? { status } : {}), ...(tournamentId !== "all" ? { tournament_id: tournamentId } : {}) });
  const tournaments = useQuery({ queryKey: ["admin-tournament-options"], queryFn: fetchAllTournaments });
  if (query.isPending || query.isError) return <QueryFeedback query={query} label="Loading registrations" />;
  if (tournaments.isError) return <QueryFeedback query={tournaments} />;
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <StatusFilter options={["pending", "approved", "rejected", "cancelled", "all"]} value={status} onChange={setStatus} />
      <Select value={tournamentId} onValueChange={setTournamentId}><SelectTrigger className="w-full sm:w-64"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All tournaments</SelectItem>{tournaments.data?.map((row) => <SelectItem key={row.id} value={row.id}>{row.name}</SelectItem>)}</SelectContent></Select>
    </div>
    {!query.items.length ? <EmptyState icon={ClipboardList} title="No registrations here" description="Change the filter to see other registrations." /> : <Panel className="divide-y divide-border p-2">{query.items.map((row) => <RegistrationRow key={row.id} registration={row} />)}</Panel>}
    <LoadMore query={query} />
  </div>;
}