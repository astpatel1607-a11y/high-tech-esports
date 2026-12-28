import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, Swords } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import QueryFeedback from "@/components/common/QueryFeedback";
import SectionHeader from "@/components/common/SectionHeader";
import StatusBadge from "@/components/common/StatusBadge";
import ResultEntryDialog from "@/components/admin/ResultEntryDialog";
import PointTable from "@/components/standings/PointTable";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatSlotDate } from "@/lib/brand";
import { configForGame, fetchAllTournaments, fetchConfigs, fetchGames, gameFormat } from "@/lib/queries";
import { buildStandings } from "@/lib/scoring";

export const Route = createFileRoute("/_authed/admin/point-table")({
  component: PointTablePage,
  head: () => ({ meta: [{ title: "Point table · High Tech Esports" }] }),
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);

function PointTablePage() {
  const queryClient = useQueryClient();
  const [tournamentId, setTournamentId] = useState("");
  const [generating, setGenerating] = useState(false);

  const tournamentsQuery = useQuery({ queryKey: ["point-table-tournaments"], queryFn: fetchAllTournaments });
  const tournaments = tournamentsQuery.data || [];
  const activeId = tournamentId || tournaments[0]?.id || "";

  const detail = useQuery({
    queryKey: ["point-table", activeId],
    enabled: Boolean(activeId),
    queryFn: async () => {
      const [tournament, registrations, matches, results, stats, configs, games] = await Promise.all([
        base44.entities.Tournament.get(activeId),
        base44.entities.Registration.filter({ tournament_id: activeId }, { sort: "slot_number", limit: 200 }).then(asArray),
        base44.entities.Match.filter({ tournament_id: activeId }, { sort: "match_number", limit: 100 }).then(asArray),
        base44.entities.MatchResult.filter({ tournament_id: activeId }, { limit: 500 }).then(asArray),
        base44.entities.PlayerStat.filter({ tournament_id: activeId }, { limit: 500 }).then(asArray),
        fetchConfigs(),
        fetchGames(),
      ]);
      return { tournament, registrations, matches, results, stats, configs, games };
    },
  });

  const data = detail.data;
  const type = data ? gameFormat(data.games, data.tournament.game_slug) : "battle_royale";
  const config = data ? configForGame(data.configs, data.tournament.game_slug) : null;
  const standings = data
    ? buildStandings({ results: data.results, config, type, tieBreakers: config?.tie_breakers })
    : [];

  async function generate() {
    setGenerating(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ["point-table", activeId] });
      toast.success(
        `Overall standings generated from ${data?.results.length || 0} match result${data?.results.length === 1 ? "" : "s"}.`,
      );
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Point table" subtitle="Enter each match's points, then generate the overall standings." />

      {tournamentsQuery.isPending ? (
        <QueryFeedback query={tournamentsQuery} label="Loading tournaments" />
      ) : tournaments.length === 0 ? (
        <Panel className="p-4 text-sm text-muted-foreground">Create a tournament first, then add its matches here.</Panel>
      ) : (
        <>
          <Panel className="space-y-3 p-4">
            <Select value={activeId} onValueChange={setTournamentId}>
              <SelectTrigger className="h-10 border-white/10 bg-white/[0.03] text-sm">
                <SelectValue placeholder="Select a tournament" />
              </SelectTrigger>
              <SelectContent>
                {tournaments.map((row) => (
                  <SelectItem key={row.id} value={row.id}>
                    {row.name} · {row.game_name || row.game_slug}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {data && (
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                {data.tournament.game_name || data.tournament.game_slug} ·{" "}
                {data.tournament.start_time ? formatSlotDate(data.tournament.start_time) : "Schedule TBA"} ·{" "}
                {data.matches.length} matches · {data.results.length} results
              </p>
            )}
          </Panel>

          {detail.isPending || detail.isError ? (
            <QueryFeedback query={detail} label="Loading match points" />
          ) : (
            <>
              <section>
                <SectionHeader
                  title="Match points"
                  subtitle={`${data.matches.length} matches · ${type === "tactical_fps" ? "series scoring" : "placement + kills"}`}
                />
                <Panel className="mt-2 divide-y divide-white/5 p-2">
                  {data.matches.length === 0 && (
                    <p className="flex items-center gap-2 px-3 py-5 text-sm text-muted-foreground">
                      <Swords className="h-3.5 w-3.5" /> No matches yet. Add matches from the tournament control room.
                    </p>
                  )}
                  {data.matches.map((match) => (
                    <div key={match.id} className="flex flex-wrap items-center justify-between gap-2 px-2 py-2.5">
                      <div className="min-w-0">
                        <p className="font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
                          Match {match.match_number}
                          {match.map ? ` · ${match.map}` : ""}
                        </p>
                        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                          {data.results.filter((row) => row.match_id === match.id).length} teams scored
                          {match.results_published ? " · published" : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={match.status} />
                        <ResultEntryDialog
                          match={match}
                          registrations={data.registrations}
                          existingResults={data.results.filter((row) => row.match_id === match.id)}
                          existingStats={data.stats.filter((row) => row.match_id === match.id)}
                          type={type}
                        />
                      </div>
                    </div>
                  ))}
                </Panel>
              </section>

              <section>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <SectionHeader title="Overall standings" subtitle={`${standings.length} teams ranked`} />
                  <Button
                    type="button"
                    size="sm"
                    onClick={generate}
                    disabled={generating}
                    className="h-8 font-heading text-[10px] font-bold uppercase tracking-[0.12em]"
                  >
                    <RefreshCw className={generating ? "mr-1 h-3.5 w-3.5 animate-spin" : "mr-1 h-3.5 w-3.5"} />
                    Generate standings
                  </Button>
                </div>
                <div className="mt-2">
                  <PointTable rows={standings} tournament={data.tournament} gameName={data.tournament.game_name} />
                </div>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}