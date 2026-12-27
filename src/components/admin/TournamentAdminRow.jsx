import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Settings2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/common/StatusBadge";
import TournamentForm from "@/components/admin/TournamentForm";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatINR, formatSlotDate } from "@/lib/brand";
import { deleteTournament, setTournamentFlags } from "@/lib/fn-admin-content";

export default function TournamentAdminRow({ tournament, games, configs }) {
  const queryClient = useQueryClient();
  const setFlags = useServerFn(setTournamentFlags);
  const removeTournament = useServerFn(deleteTournament);
  const [busy, setBusy] = useState("");

  async function patch(data, key) {
    setBusy(key);
    try {
      await setFlags({ data: { tournamentId: tournament.id, ...data } });
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not update this tournament.");
    } finally {
      setBusy("");
    }
  }

  async function remove() {
    if (!window.confirm(`Delete "${tournament.name}" and all its matches, results and registrations?`)) return;
    setBusy("delete");
    try {
      await removeTournament({ data: { tournamentId: tournament.id } });
      toast.success("Tournament deleted.");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not delete this tournament.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-2 px-3 py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
            {tournament.name}
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            {tournament.game_name || tournament.game_slug} · {formatINR(tournament.prize_pool)} prize ·{" "}
            {tournament.slots_booked || 0}/{tournament.total_slots || 0} slots
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
            {tournament.start_time ? formatSlotDate(tournament.start_time) : "No start time"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={tournament.status} />
          {tournament.featured && <StatusBadge status="live" />}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2 py-1">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">Published</span>
          <Switch disabled={Boolean(busy)} checked={Boolean(tournament.published)} onCheckedChange={(value) => patch({ published: value }, "published")} />
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2 py-1">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">Featured</span>
          <Switch disabled={Boolean(busy)} checked={Boolean(tournament.featured)} onCheckedChange={(value) => patch({ featured: value }, "featured")} />
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2 py-1">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">Reg open</span>
          <Switch disabled={Boolean(busy)} checked={tournament.registration_open !== false} onCheckedChange={(value) => patch({ registrationOpen: value }, "registration")} />
        </div>
        <Select disabled={Boolean(busy)} value={tournament.status || "upcoming"} onValueChange={(value) => patch({ status: value }, "status")}>
          <SelectTrigger className="h-8 w-[118px] text-[11px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="live">Live</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <div className="ml-auto flex items-center gap-1.5">
          <TournamentForm tournament={tournament} games={games} configs={configs} />
          <Button size="sm" variant="outline" className="h-7 border-primary/30 bg-primary/10 px-2 text-primary" asChild>
            <Link to="/admin/tournaments/$tournamentId" params={{ tournamentId: tournament.id }}>
              <Settings2 className="mr-1 h-3 w-3" /> Manage
            </Link>
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={busy === "delete"}
            onClick={remove}
            className="h-7 border-red-500/30 bg-red-500/10 px-2 text-red-300 hover:bg-red-500/20"
          >
            {busy === "delete" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
          </Button>
        </div>
      </div>
    </div>
  );
}