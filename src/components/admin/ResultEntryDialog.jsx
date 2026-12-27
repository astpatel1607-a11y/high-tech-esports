import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ClipboardCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { saveMatchResults } from "@/lib/fn-admin";

const num = (value) => Number(value) || 0;

export default function ResultEntryDialog({ match, registrations = [], existingResults = [], existingStats = [], type }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveMatchResults);
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [playerStats, setPlayerStats] = useState([]);
  const [showStats, setShowStats] = useState(false);
  const [publish, setPublish] = useState(false);
  const [busy, setBusy] = useState(false);

  const approved = registrations.filter((row) => row.status === "approved");

  function build() {
    setRows(
      approved.map((reg) => {
        const existing = existingResults.find((row) => row.team_id === reg.team_id);
        return {
          team_id: reg.team_id,
          team_name: reg.team_name,
          placement: existing?.placement ? String(existing.placement) : "",
          kills: existing ? String(existing.kills ?? 0) : "",
          map_wins: existing ? String(existing.map_wins ?? 0) : "",
          map_losses: existing ? String(existing.map_losses ?? 0) : "",
          series_won: Boolean(existing?.series_won),
          series_score: existing?.series_score || "",
        };
      }),
    );
    setPlayerStats(
      approved.flatMap((reg) =>
        (reg.members || []).map((member) => {
          const existing = existingStats.find(
            (row) => row.team_id === reg.team_id && row.player_name === (member.ign || member.name),
          );
          return {
            team_id: reg.team_id,
            team_name: reg.team_name,
            player_name: member.ign || member.name,
            kills: existing ? String(existing.kills ?? 0) : "",
            deaths: existing ? String(existing.deaths ?? 0) : "",
            assists: existing ? String(existing.assists ?? 0) : "",
          };
        }),
      ),
    );
    setShowStats(existingStats.length > 0);
    setPublish(Boolean(match.results_published));
  }

  function onOpenChange(next) {
    setOpen(next);
    if (next) build();
  }

  const setRow = (teamId, key, value) =>
    setRows((prev) => prev.map((row) => (row.team_id === teamId ? { ...row, [key]: value } : row)));
  const setStat = (teamId, playerName, key, value) =>
    setPlayerStats((prev) =>
      prev.map((row) =>
        row.team_id === teamId && row.player_name === playerName ? { ...row, [key]: value } : row,
      ),
    );

  async function submit(event) {
    event.preventDefault();
    const payloadRows = rows
      .filter((row) => (type === "battle_royale" ? num(row.placement) >= 1 : true))
      .map((row) => ({
        team_id: row.team_id,
        team_name: row.team_name,
        ...(type === "battle_royale"
          ? { placement: num(row.placement), kills: num(row.kills) }
          : {
              map_wins: num(row.map_wins),
              map_losses: num(row.map_losses),
              series_won: Boolean(row.series_won),
              series_score: row.series_score || "",
            }),
      }));

    if (!payloadRows.length) {
      toast.error(type === "battle_royale" ? "Enter a placement for at least one team." : "Nothing to save.");
      return;
    }

    const includedTeams = new Set(payloadRows.map((row) => row.team_id));
    const statsPayload = playerStats
      .filter((row) => includedTeams.has(row.team_id) && [row.kills, row.deaths, row.assists].some((value) => value !== ""))
      .map((row) => ({ team_id: row.team_id, team_name: row.team_name, player_name: row.player_name, kills: num(row.kills), deaths: num(row.deaths), assists: num(row.assists) }));

    setBusy(true);
    try {
      await save({ data: { matchId: match.id, type, publish, rows: payloadRows, playerStats: statsPayload } });
      toast.success(publish ? "Results published and standings updated." : "Results saved as draft.");
      setOpen(false);
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not save these results.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-7 border-primary/30 bg-primary/10 px-2 font-heading text-[10px] font-bold uppercase tracking-[0.1em] text-primary">
          <ClipboardCheck className="mr-1 h-3 w-3" /> Results
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto border-white/10 bg-[hsl(220_46%_7%)]">
        <DialogHeader>
          <DialogTitle className="font-heading text-sm uppercase tracking-[0.08em]">
            Match {match.match_number} results
          </DialogTitle>
        </DialogHeader>

        {approved.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">
            Approve at least one team for this tournament before entering results.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div className="space-y-1.5">
              <div className="grid grid-cols-[1.6fr_repeat(2,1fr)] gap-1.5 px-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                <span>Team</span>
                {type === "battle_royale" ? (
                  <>
                    <span>Placement</span>
                    <span>Kills</span>
                  </>
                ) : (
                  <>
                    <span>Map wins</span>
                    <span>Map losses</span>
                  </>
                )}
              </div>
              {rows.map((row) => (
                <div key={row.team_id} className="grid grid-cols-[1.6fr_repeat(2,1fr)] items-center gap-1.5">
                  <span className="truncate font-heading text-[10px] font-bold uppercase tracking-[0.05em] text-foreground">
                    {row.team_name}
                  </span>
                  {type === "battle_royale" ? (
                    <>
                      <Input value={row.placement} onChange={(event) => setRow(row.team_id, "placement", event.target.value.replace(/[^0-9]/g, ""))} className="h-8 text-xs" inputMode="numeric" placeholder="1" />
                      <Input value={row.kills} onChange={(event) => setRow(row.team_id, "kills", event.target.value.replace(/[^0-9]/g, ""))} className="h-8 text-xs" inputMode="numeric" placeholder="0" />
                    </>
                  ) : (
                    <>
                      <Input value={row.map_wins} onChange={(event) => setRow(row.team_id, "map_wins", event.target.value.replace(/[^0-9]/g, ""))} className="h-8 text-xs" inputMode="numeric" placeholder="0" />
                      <Input value={row.map_losses} onChange={(event) => setRow(row.team_id, "map_losses", event.target.value.replace(/[^0-9]/g, ""))} className="h-8 text-xs" inputMode="numeric" placeholder="0" />
                    </>
                  )}
                </div>
              ))}
            </div>

            {type === "tactical_fps" && (
              <div className="space-y-1.5">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Series winner & score</p>
                {rows.map((row) => (
                  <div key={row.team_id} className="flex items-center gap-2 rounded-lg border border-white/10 px-2 py-1.5">
                    <span className="flex-1 truncate font-heading text-[10px] font-bold uppercase tracking-[0.05em] text-foreground">
                      {row.team_name}
                    </span>
                    <Input value={row.series_score} onChange={(event) => setRow(row.team_id, "series_score", event.target.value)} className="h-7 w-16 text-xs" placeholder="2-1" maxLength={12} />
                    <Switch checked={Boolean(row.series_won)} onCheckedChange={(value) => setRow(row.team_id, "series_won", value)} />
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between rounded-lg border border-white/10 px-3 py-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Player stats</span>
              <Switch checked={showStats} onCheckedChange={setShowStats} />
            </div>

            {showStats && (
              <div className="max-h-64 space-y-2 overflow-y-auto rounded-lg border border-white/10 p-2">
                {playerStats.map((row) => (
                  <div key={`${row.team_id}-${row.player_name}`} className="grid grid-cols-[1.4fr_repeat(3,1fr)] items-center gap-1.5">
                    <span className="truncate text-[10px] text-muted-foreground">{row.player_name}</span>
                    <Input value={row.kills} onChange={(event) => setStat(row.team_id, row.player_name, "kills", event.target.value.replace(/[^0-9]/g, ""))} className="h-7 text-xs" inputMode="numeric" placeholder="K" />
                    <Input value={row.deaths} onChange={(event) => setStat(row.team_id, row.player_name, "deaths", event.target.value.replace(/[^0-9]/g, ""))} className="h-7 text-xs" inputMode="numeric" placeholder="D" />
                    <Input value={row.assists} onChange={(event) => setStat(row.team_id, row.player_name, "assists", event.target.value.replace(/[^0-9]/g, ""))} className="h-7 text-xs" inputMode="numeric" placeholder="A" />
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between rounded-lg border border-white/10 px-3 py-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Publish to leaderboards
              </span>
              <Switch checked={publish} onCheckedChange={setPublish} />
            </div>

            <Button type="submit" disabled={busy} className="h-10 w-full font-heading text-[10px] font-bold uppercase tracking-[0.14em]">
              {busy && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              {publish ? "Save & publish" : "Save draft"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}