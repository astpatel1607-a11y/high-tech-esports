import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import { useState } from "react";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import EmptyState, { LoadingBlock } from "@/components/common/EmptyState";
import RegistrationRow from "@/components/admin/RegistrationRow";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin/registrations")({
  component: AdminRegistrations,
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);
const FILTERS = ["pending", "approved", "rejected", "cancelled", "all"];

function AdminRegistrations() {
  const [status, setStatus] = useState("pending");
  const [tournamentId, setTournamentId] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-registrations"],
    queryFn: async () => {
      const [registrations, tournaments] = await Promise.all([
        base44.entities.Registration.list({ sort: "-created_date", limit: 300 }),
        base44.entities.Tournament.list({ sort: "-created_date", limit: 100 }),
      ]);
      return { registrations: asArray(registrations), tournaments: asArray(tournaments) };
    },
  });

  if (isLoading || !data) return <LoadingBlock label="Loading registrations" />;

  const rows = data.registrations.filter((row) => {
    if (status !== "all" && row.status !== status) return false;
    if (tournamentId !== "all" && row.tournament_id !== tournamentId) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setStatus(key)}
            className={cn(
              "rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
              status === key ? "border-primary/40 bg-primary/10 text-primary" : "border-white/10 text-muted-foreground hover:text-foreground",
            )}
          >
            {key}
          </button>
        ))}
        <Select value={tournamentId} onValueChange={setTournamentId}>
          <SelectTrigger className="ml-auto h-8 w-full max-w-[240px] text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All tournaments</SelectItem>
            {data.tournaments.map((row) => (
              <SelectItem key={row.id} value={row.id}>{row.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No registrations here" description="Switch the filter or wait for teams to register." />
      ) : (
        <Panel className="divide-y divide-white/5 p-2">
          {rows.map((row) => (
            <RegistrationRow key={row.id} registration={row} />
          ))}
        </Panel>
      )}
    </div>
  );
}