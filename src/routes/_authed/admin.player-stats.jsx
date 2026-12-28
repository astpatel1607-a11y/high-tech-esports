import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import QueryFeedback from "@/components/common/QueryFeedback";
import SectionHeader from "@/components/common/SectionHeader";
import MatchStatsList from "@/components/admin/MatchStatsList";
import PlayerStatEditor from "@/components/admin/PlayerStatEditor";
import ScoreboardExtract from "@/components/admin/ScoreboardExtract";
import MvpPost from "@/components/standings/MvpPost";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchAllTournaments } from "@/lib/queries";
import { saveTeamPlayerStats } from "@/lib/fn-admin-stats";

export const Route = createFileRoute("/_authed/admin/player-stats")({
  component: PlayerStatsPage,
  head: () => ({ meta: [{ title: "Player stats · High Tech Esports" }] }),
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);

function PlayerStatsPage() {
  const queryClient = useQueryClient();
  const save = useServerFn(saveTeamPlayerStats);
  const [tournamentId, setTournamentId] = useState("");
  const [matchId, setMatchId] = useState("");
  const [teamId, setTeamId] = useState("");
  const [rows, setRows] = useState([]);
  const [saving, setSaving] = useState(false);

  const tournamentsQuery = useQuery({ queryKey: ["stats-tournaments"], queryFn: fetchAllTournaments });
  const tournaments = tournamentsQuery.data || [];
  const activeTournamentId = tournamentId || tournaments[0]?.id || "";

  const setupQuery = useQuery({
    queryKey: ["stats-setup", activeTournamentId],
    enabled: Boolean(activeTournamentId),
    queryFn: async () => {
      const [matches, registrations] = await Promise.all([
        base44.entities.Match.filter({ tournament_id: activeTournamentId }, { sort: "match_number", limit: 100 }),
        base44.entities.Registration.filter(
          { tournament_id: activeTournamentId, status: "approved" },
          { sort: "slot_number", limit: 200 },
        ),
      ]);
      return { matches: asArray(matches), teams: asArray(registrations) };
    },
  });

  const matches = setupQuery.data?.matches || [];
  const teams = setupQuery.data?.teams || [];
  const activeMatchId = matches.some((row) => row.id === matchId) ? matchId : matches[0]?.id || "";
  const activeTeamId = teams.some((row) => (row.team_id || row.id) === teamId)
    ? teamId
    : teams[0]?.team_id || teams[0]?.id || "";

  const match = matches.find((row) => row.id === activeMatchId) || null;
  const team = teams.find((row) => (row.team_id || row.id) === activeTeamId) || null;

  const statsQuery = useQuery({
    queryKey: ["stats-match", activeMatchId],
    enabled: Boolean(activeMatchId),
    queryFn: () => base44.entities.PlayerStat.filter({ match_id: activeMatchId }, { limit: 200 }).then(asArray),
  });

  const matchStats = statsQuery.data || [];

  useEffect(() => {
    const existing = matchStats.filter((row) => row.team_id === activeTeamId);
    setRows(
      existing.map((row) => ({
        player_name: row.player_name || "",
        kills: String(row.kills ?? 0),
        damage: String(row.damage ?? 0),
        assists: String(row.assists ?? 0),
        is_mvp: Boolean(row.is_mvp),
      })),
    );
  }, [activeTeamId, statsQuery.data]);

  async function submit() {
    const clean = rows.filter((row) => row.player_name.trim());
    if (!clean.length) {
      toast.error("Add at least one player.");
      return;
    }
    if (!activeMatchId || !activeTeamId) return;
    setSaving(true);
    try {
      await save({
        data: {
          matchId: activeMatchId,
          teamId: activeTeamId,
          rows: clean.map((row) => ({
            player_name: row.player_name.trim(),
            kills: Number(row.kills) || 0,
            damage: Number(row.damage) || 0,
            assists: Number(row.assists) || 0,
            is_mvp: Boolean(row.is_mvp),
          })),
        },
      });
      toast.success("Player stats saved. Profiles and leaderboards updated.");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not save these stats.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Player stats"
        subtitle="Upload the match picture, read the kills and damage, then save it per match and per team."
      />

      {tournamentsQuery.isPending ? (
        <QueryFeedback query={tournamentsQuery} label="Loading tournaments" />
      ) : tournaments.length === 0 ? (
        <Panel className="p-4 text-sm text-muted-foreground">Create a tournament first.</Panel>
      ) : (
        <>
          <Panel className="grid gap-2 p-4 sm:grid-cols-3">
            <Select value={activeTournamentId} onValueChange={setTournamentId}>
              <SelectTrigger className="h-10 border-white/10 bg-white/[0.03] text-sm">
                <SelectValue placeholder="Tournament" />
              </SelectTrigger>
              <SelectContent>
                {tournaments.map((row) => (
                  <SelectItem key={row.id} value={row.id}>
                    {row.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={activeMatchId} onValueChange={setMatchId}>
              <SelectTrigger className="h-10 border-white/10 bg-white/[0.03] text-sm">
                <SelectValue placeholder="Match" />
              </SelectTrigger>
              <SelectContent>
                {matches.map((row) => (
                  <SelectItem key={row.id} value={row.id}>
                    Match {row.match_number}
                    {row.map ? ` · ${row.map}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={activeTeamId} onValueChange={setTeamId}>
              <SelectTrigger className="h-10 border-white/10 bg-white/[0.03] text-sm">
                <SelectValue placeholder="Team" />
              </SelectTrigger>
              <SelectContent>
                {teams.map((row) => (
                  <SelectItem key={row.team_id || row.id} value={row.team_id || row.id}>
                    {row.team_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Panel>

          {setupQuery.isPending || setupQuery.isError ? (
            <QueryFeedback query={setupQuery} label="Loading matches" />
          ) : matches.length === 0 || teams.length === 0 ? (
            <Panel className="p-4 text-sm text-muted-foreground">
              This tournament needs at least one match and one approved team before player stats can be added.
            </Panel>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="space-y-3">
                <Panel className="space-y-3 p-4">
                  <div>
                    <p className="font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-foreground">
                      {team?.team_name || "Team"} · Match {match?.match_number || 1}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                      Upload the scoreboard picture and the stats are read automatically
                    </p>
                  </div>

                  <ScoreboardExtract
                    teamName={team?.team_name || ""}
                    onExtracted={(players) =>
                      setRows(
                        players.map((player) => ({
                          player_name: player.player_name,
                          kills: String(player.kills ?? 0),
                          damage: String(player.damage ?? 0),
                          assists: String(player.assists ?? 0),
                          is_mvp: false,
                        })),
                      )
                    }
                  />

                  <PlayerStatEditor rows={rows} onChange={setRows} />

                  <Button
                    type="button"
                    size="sm"
                    onClick={submit}
                    disabled={saving || statsQuery.isPending}
                    className="h-8 w-full font-heading text-[10px] font-bold uppercase tracking-[0.12em]"
                  >
                    {saving ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Save className="mr-1 h-3.5 w-3.5" />}
                    Save team stats
                  </Button>
                </Panel>

                <Panel className="space-y-2 p-4">
                  <p className="font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-foreground">
                    Match player list
                  </p>
                  <MatchStatsList stats={matchStats} />
                </Panel>
              </section>

              <section className="space-y-2">
                <SectionHeader title="MVP post" subtitle="Top 5 players of this match, ready to post." />
                <MvpPost tournament={tournaments.find((row) => row.id === activeTournamentId)} match={match} stats={matchStats} />
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}