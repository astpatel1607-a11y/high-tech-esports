import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound, Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/common/StatusBadge";
import ResultEntryDialog from "@/components/admin/ResultEntryDialog";
import EditMatchDialog from "@/components/admin/EditMatchDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatSlotDate } from "@/lib/brand";
import { deleteMatch, setMatchState, updateMatchRoom } from "@/lib/fn-admin";

const toLocalInput = (iso) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function MatchAdminRow({ match, room, registrations, results, stats, type }) {
  const queryClient = useQueryClient();
  const saveRoom = useServerFn(updateMatchRoom);
  const setState = useServerFn(setMatchState);
  const remove = useServerFn(deleteMatch);
  const [roomId, setRoomId] = useState(room?.room_id || "");
  const [roomPassword, setRoomPassword] = useState(room?.room_password || "");
  const [revealAt, setRevealAt] = useState(toLocalInput(room?.reveal_at));
  const [busy, setBusy] = useState("");

  async function commitRoom() {
    setBusy("room");
    try {
      await saveRoom({
        data: { matchId: match.id, roomId, roomPassword, revealAt: revealAt ? new Date(revealAt).toISOString() : "" },
      });
      toast.success("Room details saved. Approved captains were notified.");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not save room details.");
    } finally {
      setBusy("");
    }
  }

  async function patch(data, key) {
    setBusy(key);
    try {
      await setState({ data: { matchId: match.id, ...data } });
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not update this match.");
    } finally {
      setBusy("");
    }
  }

  async function removeMatch() {
    if (!window.confirm(`Delete match ${match.match_number} with its results and room?`)) return;
    setBusy("delete");
    try {
      await remove({ data: { matchId: match.id } });
      toast.success("Match deleted.");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not delete this match.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-2.5 px-3 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
            Match {match.match_number}
            {match.map ? <span className="text-muted-foreground"> · {match.map}</span> : null}
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            {match.scheduled_time ? formatSlotDate(match.scheduled_time) : "Time TBA"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <EditMatchDialog match={match} />
          <StatusBadge status={match.status} />
          {match.results_published && <StatusBadge status="approved" />}
          <Select disabled={Boolean(busy)} value={match.status || "scheduled"} onValueChange={(value) => patch({ status: value }, "status")}>
            <SelectTrigger className="h-7 w-[104px] text-[10px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="live">Live</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <ResultEntryDialog
            match={match}
            registrations={registrations}
            existingResults={results}
            existingStats={stats}
            type={type}
          />
          <Button
            size="sm"
            variant="outline"
            disabled={Boolean(busy)}
            onClick={removeMatch}
            className="h-7 border-red-500/30 bg-red-500/10 px-2 text-red-300 hover:bg-red-500/20"
          >
            {busy === "delete" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
          </Button>
        </div>
      </div>

      <div className="grid gap-2 rounded-lg border border-border bg-card p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.2fr_auto] lg:items-end">
        <div className="space-y-1">
          <p className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            <KeyRound className="h-2.5 w-2.5" /> Room ID
          </p>
          <Input value={roomId} onChange={(event) => setRoomId(event.target.value)} className="h-8 text-xs" maxLength={40} placeholder="e.g. 8842190" />
        </div>
        <div className="space-y-1">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Password</p>
          <Input value={roomPassword} onChange={(event) => setRoomPassword(event.target.value)} className="h-8 text-xs" maxLength={40} placeholder="room pass" />
        </div>
        <div className="space-y-1">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Reveal at</p>
          <Input type="datetime-local" value={revealAt} onChange={(event) => setRevealAt(event.target.value)} className="h-8 text-xs" />
        </div>
        <Button size="sm" disabled={busy === "room"} onClick={commitRoom} className="h-8 font-heading text-[10px] font-bold uppercase tracking-[0.12em]">
          {busy === "room" ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Save className="mr-1 h-3 w-3" />} Room
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Results published</span>
        <Switch disabled={Boolean(busy)} checked={Boolean(match.results_published)} onCheckedChange={(value) => patch({ publish: value }, "publish")} />
      </div>
    </div>
  );
}