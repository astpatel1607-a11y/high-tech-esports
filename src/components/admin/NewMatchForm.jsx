import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveMatch } from "@/lib/fn-admin";

export default function NewMatchForm({ tournamentId, nextNumber = 1, match, onSaved }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveMatch);
  const [matchNumber, setMatchNumber] = useState(String(match?.match_number || nextNumber));
  const [map, setMap] = useState(match?.map || "");
  const [scheduledTime, setScheduledTime] = useState("");
  const [status, setStatus] = useState(match?.status || "scheduled");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!match?.scheduled_time) return;
    const date = new Date(match.scheduled_time);
    if (!Number.isNaN(date.getTime())) setScheduledTime(new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
  }, [match?.scheduled_time]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await save({
        data: {
          id: match?.id,
          notes: match?.notes || "",
          tournamentId,
          matchNumber: Number(matchNumber) || 1,
          map,
          scheduledTime: scheduledTime ? new Date(scheduledTime).toISOString() : "",
          status,
        },
      });
      toast.success(match ? "Match updated." : "Match added.");
      if (!match) { setMap(""); setScheduledTime(""); setMatchNumber(String((Number(matchNumber) || 1) + 1)); }
      await queryClient.invalidateQueries();
      onSaved?.();
    } catch (error) {
      toast.error(error?.message || "Could not add this match.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-2 rounded-xl border border-border bg-card p-3 sm:grid-cols-2 sm:items-end">
      <div className="space-y-1">
        <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Match</Label>
        <Input value={matchNumber} onChange={(event) => setMatchNumber(event.target.value)} type="number" min="1" max="50" required className="h-8 text-xs" />
      </div>
      <div className="space-y-1">
        <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Map</Label>
        <Input value={map} onChange={(event) => setMap(event.target.value)} className="h-8 text-xs" placeholder="Erangel" maxLength={60} />
      </div>
      <div className="space-y-1">
        <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Scheduled</Label>
        <Input type="datetime-local" value={scheduledTime} onChange={(event) => setScheduledTime(event.target.value)} className="h-8 text-xs" />
      </div>
      <div className="space-y-1">
        <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Status</Label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="live">Live</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" size="sm" disabled={busy} className="h-8 font-heading text-[10px] font-bold uppercase tracking-[0.12em]">
        {busy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Plus className="mr-1 h-3 w-3" />} {match ? "Save changes" : "Add match"}
      </Button>
    </form>
  );
}