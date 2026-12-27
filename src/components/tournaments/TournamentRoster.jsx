import { Users } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";

export default function TournamentRoster({ roster = [] }) {
  if (!roster.length) {
    return (
      <EmptyState
        icon={Users}
        title="No teams registered yet"
        description="Be the first roster to lock a slot in this tournament."
      />
    );
  }

  return (
    <div className="divide-y divide-white/5">
      {roster.map((team) => (
        <div key={team.id} className="flex items-start gap-3 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 font-heading text-[11px] font-bold text-primary">
            {team.slot_number || "–"}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-heading text-[12px] font-bold uppercase tracking-[0.05em] text-foreground">
                {team.team_name}
              </p>
              <StatusBadge status={team.status} />
            </div>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Captain {team.captain_ign || "TBA"} · {(team.members || []).length} players
            </p>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground/80">
              {(team.members || []).map((member) => member.ign).join(" · ")}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}