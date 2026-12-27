import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveMatch } from "@/lib/fn-admin";

export default function NewMatchForm({ tournamentId, nextNumber = 1 }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveMatch);
  const [matchNumber, setMatchNumber] = useState(String(nextNumber));
  const [map, setMap] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [status, setStatus] = useState("scheduled");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await save({
        data: {
          tournamentId,
          matchNumber: Number(matchNumber) || 1,
          map,
          scheduledTime: scheduledTime ? new Date(scheduledTime).toISOString() : "",
          status,
        },
      });
      toast.success("Match added.");
      setMap("");
      setScheduledTime("");
      setMatchNumber(String((Number(matchNumber) || 1) + 1));
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not add this match.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:grid-cols-[80px_1fr_1fr_130px_auto] sm:items-end">
      <div className="space-y-1">
        <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Match</Label>
        <Input value={matchNumber} onChange={(event) => setMatchNumber(event.target.value.replace(/[^0-9]/g, ""))} className="h-8 text-xs" inputMode="numeric" />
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
        {busy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Plus className="mr-1 h-3 w-3" />} Add
      </Button>
    </form>
  );
}