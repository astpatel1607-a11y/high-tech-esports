import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import Panel from "@/components/common/Panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveScoringConfig } from "@/lib/fn-admin-content";
import DeleteScoringProfile from "@/components/admin/DeleteScoringProfile";

export default function ScoringConfigCard({ config, gameName }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveScoringConfig);
  const [name, setName] = useState(config.name);
  const [placement, setPlacement] = useState((config.placement_points || []).join(", "));
  const [killPoints, setKillPoints] = useState(String(config.kill_points ?? 1));
  const [winPoints, setWinPoints] = useState(String(config.win_points ?? 3));
  const [mapWinPoints, setMapWinPoints] = useState(String(config.map_win_points ?? 1));
  const [notes, setNotes] = useState(config.notes || "");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    const placementPoints = placement.trim() ? placement.split(",").map((value) => Number(value.trim())) : [];
    if (placementPoints.some((value) => !Number.isFinite(value) || value < 0)) {
      toast.error("Placement points must be non-negative numbers separated by commas.");
      setBusy(false);
      return;
    }
    try {
      await save({
        data: {
          id: config.id,
          name,
          placementPoints,
          killPoints: Number(killPoints) || 0,
          winPoints: Number(winPoints) || 0,
          mapWinPoints: Number(mapWinPoints) || 0,
          notes,
        },
      });
      toast.success("Scoring updated. Standings recalculate instantly.");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not save this scoring profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel className="p-4">
      <form onSubmit={submit} className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-heading text-[12px] font-bold uppercase tracking-[0.06em] text-foreground">{config.name}</p>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              {gameName || config.name} · {config.type === "tactical_fps" ? "series scoring" : "placement scoring"}
              {config.is_default ? " · default" : ""}
            </p>
          </div>
          <Button type="submit" size="sm" disabled={busy} className="h-8 font-heading text-[10px] font-bold uppercase tracking-[0.12em]">
            {busy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Save className="mr-1 h-3 w-3" />} Save
          </Button>
        </div>

        <div className="space-y-1"><Label className="text-xs">Profile name</Label><Input value={name} onChange={(event) => setName(event.target.value)} minLength={3} maxLength={80} required /></div>
        {config.type === "tactical_fps" ? (
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Series win points</Label>
              <Input value={winPoints} onChange={(event) => setWinPoints(event.target.value.replace(/[^0-9]/g, ""))} className="h-8 text-xs" inputMode="numeric" />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Points per map win</Label>
              <Input value={mapWinPoints} onChange={(event) => setMapWinPoints(event.target.value.replace(/[^0-9]/g, ""))} className="h-8 text-xs" inputMode="numeric" />
            </div>
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-[2fr_1fr]">
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Placement points (1st to last, comma separated)
              </Label>
              <Input value={placement} onChange={(event) => setPlacement(event.target.value)} className="h-8 text-xs" placeholder="12, 9, 8, 7, 6, 5, 4, 3, 2, 1" />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Points per kill</Label>
              <Input value={killPoints} onChange={(event) => setKillPoints(event.target.value.replace(/[^0-9]/g, ""))} className="h-8 text-xs" inputMode="numeric" />
            </div>
          </div>
        )}

        <div className="space-y-1">
          <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Notes</Label>
          <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} maxLength={400} className="text-xs" />
        </div>
        <DeleteScoringProfile config={config} />
      </form>
    </Panel>
  );
}