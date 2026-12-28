import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react";
import { useMemo, useState } from "react";
import EmptyState from "@/components/common/EmptyState";
import TournamentCard from "@/components/tournaments/TournamentCard";
import { fetchGames } from "@/lib/queries";
import { cn } from "@/lib/utils";
import useEntityPage from "@/hooks/useEntityPage";
import QueryFeedback from "@/components/common/QueryFeedback";
import LoadMore from "@/components/common/LoadMore";

export const Route = createFileRoute("/_authed/tournaments/")({
  validateSearch: (search) => ({
    game: typeof search.game === "string" && search.game ? search.game : undefined,
  }),
  component: TournamentsPage,
  head: () => ({ meta: [{ title: "Tournaments · High Tech Esports" }] }),
});

const TABS = [
  { key: "all", label: "All" },
  { key: "live", label: "Live" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
];

// Every tournament sits in exactly one bucket: running ones are live, future ones are
// upcoming and finished ones are completed.
const TAB_FILTERS = {
  live: (now) => ({ $or: [{ status: "live" }, { status: "upcoming", start_time: { $lte: now } }] }),
  upcoming: (now) => ({
    $or: [
      { status: "upcoming", start_time: { $gt: now } },
      { status: "upcoming", start_time: { $exists: false } },
    ],
  }),
  completed: () => ({ status: "completed" }),
};

function TournamentsPage() {
  const { game } = Route.useSearch();
  const [tab, setTab] = useState("all");

  const gamesQuery = useQuery({ queryKey: ["tournament-game-options"], queryFn: fetchGames });
  const now = useMemo(() => new Date().toISOString(), []);
  const statusFilter = TAB_FILTERS[tab] ? TAB_FILTERS[tab](now) : {};
  const query = useEntityPage("Tournament", { published: true, ...(game ? { game_slug: game } : {}), ...statusFilter }, "start_time", 12);
  const data = { games: gamesQuery.data || [] };
  const tournaments = query.items;

  return (
    <div className="animate-rise space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">Compete</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold uppercase tracking-[0.06em] text-glow">Tournaments</h1>
        <p className="mt-1 text-sm text-muted-foreground">Live slot availability, verified rosters, instant standings.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          to="/tournaments"
          search={{}}
          className={cn(
            "rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
            !game ? "border-primary/40 bg-primary/10 text-primary" : "border-white/10 text-muted-foreground hover:text-foreground",
          )}
        >
          All games
        </Link>
        {(data?.games || []).map((row) => (
          <Link
            key={row.id}
            to="/tournaments"
            search={{ game: row.slug }}
            className={cn(
              "rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
              game === row.slug ? "border-primary/40 bg-primary/10 text-primary" : "border-white/10 text-muted-foreground hover:text-foreground",
            )}
          >
            {row.name}
          </Link>
        ))}
      </div>

      <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
        {TABS.map((row) => (
          <button
            key={row.key}
            type="button"
            onClick={() => setTab(row.key)}
            className={cn(
              "rounded-lg px-3 py-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.12em] transition-colors",
              tab === row.key ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {row.label}
          </button>
        ))}
      </div>

      {query.isPending || query.isError ? (
        <QueryFeedback query={query} label="Loading tournaments" />
      ) : tournaments.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No tournaments here"
          description="Try another game or filter. New events are published by the admin team regularly."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((row) => (
            <TournamentCard key={row.id} tournament={row} />
          ))}
        </div>
      )}
      {!query.isPending && !query.isError && <LoadMore query={query} />}
    </div>
  );
}