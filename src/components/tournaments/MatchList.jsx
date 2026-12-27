import { Link } from "@tanstack/react-router";
import { ChevronRight, MapPin } from "lucide-react";
import StatusBadge from "@/components/common/StatusBadge";
import { formatSlotDate } from "@/lib/brand";

export default function MatchList({ matches = [] }) {
  if (!matches.length) {
    return (
      <p className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-6 text-center text-sm text-muted-foreground">
        Match schedule will appear once the admin publishes it.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {matches.map((match) => (
        <Link
          key={match.id}
          to="/matches/$matchId"
          params={{ matchId: match.id }}
          className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2.5 transition-colors hover:border-primary/30 hover:bg-primary/5"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 font-heading text-[11px] font-bold text-primary">
            M{match.match_number}
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-foreground">
              {match.map || "Map TBA"}
              <StatusBadge status={match.status} />
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {formatSlotDate(match.scheduled_time)}
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      ))}
    </div>
  );
}