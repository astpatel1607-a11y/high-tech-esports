import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react";
import { useState } from "react";
import Panel from "@/components/common/Panel";
import EmptyState, { LoadingBlock } from "@/components/common/EmptyState";
import TournamentForm from "@/components/admin/TournamentForm";
import TournamentAdminRow from "@/components/admin/TournamentAdminRow";
import { fetchAllTournaments, fetchConfigs, fetchGames } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin/tournaments")({
  component: AdminTournaments,
});

const FILTERS = ["all", "upcoming", "live", "completed"];

function AdminTournaments() {
  const [filter, setFilter] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-tournaments"],
    queryFn: async () => {
      const [tournaments, games, configs] = await Promise.all([
        fetchAllTournaments(),
        fetchGames(),
        fetchConfigs(),
      ]);
      return { tournaments, games, configs };
    },
  });

  if (isLoading || !data) return <LoadingBlock label="Loading tournaments" />;

  const rows = data.tournaments.filter((row) => filter === "all" || row.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={cn(
              "rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
              filter === key ? "border-primary/40 bg-primary/10 text-primary" : "border-white/10 text-muted-foreground hover:text-foreground",
            )}
          >
            {key}
          </button>
        ))}
        <div className="ml-auto">
          <TournamentForm games={data.games} configs={data.configs} />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Trophy} title="No tournaments here" description="Create one to open registrations for a game." />
      ) : (
        <Panel className="divide-y divide-white/5 p-2">
          {rows.map((tournament) => (
            <TournamentAdminRow key={tournament.id} tournament={tournament} games={data.games} configs={data.configs} />
          ))}
        </Panel>
      )}
    </div>
  );
}