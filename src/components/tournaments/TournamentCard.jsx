import { Link } from "@tanstack/react-router";
import { CalendarClock, Trophy, Users } from "lucide-react";
import Panel from "@/components/common/Panel";
import StatusBadge from "@/components/common/StatusBadge";
import { Image } from "@/components/ui/image";
import { formatINR, formatSlotDate } from "@/lib/brand";
import { effectiveTournamentStatus } from "@/lib/tournamentStatus";

export default function TournamentCard({ tournament }) {
  const booked = Number(tournament.slots_booked || 0);
  const total = Number(tournament.total_slots || 0);
  const fill = total > 0 ? Math.min(100, Math.round((booked / total) * 100)) : 0;

  return (
    <Link to="/tournaments/$tournamentId" params={{ tournamentId: tournament.id }} className="group block h-full">
      <Panel className="flex h-full flex-col overflow-hidden p-0 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/40">
        <div className="relative h-28 overflow-hidden">
          {tournament.banner_url ? (
            <Image src={tournament.banner_url} alt={tournament.name} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-primary/25 via-secondary to-background tech-grid" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(220_46%_6%)] to-transparent" />
          <div className="absolute left-3 top-3">
            <StatusBadge status={effectiveTournamentStatus(tournament)} />
          </div>
          <span className="absolute bottom-2.5 right-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/80">
            {tournament.game_name || tournament.game_slug}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-heading text-[13px] font-bold uppercase leading-snug tracking-[0.06em] text-foreground">
            {tournament.name}
          </h3>
          <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5 text-primary/70" />
            {formatSlotDate(tournament.start_time)}
          </p>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/5 pt-3">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Prize pool</p>
              <p className="mt-0.5 flex items-center gap-1 font-heading text-sm font-bold text-primary">
                <Trophy className="h-3.5 w-3.5" />
                {formatINR(tournament.prize_pool)}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Entry</p>
              <p className="mt-0.5 font-heading text-sm font-bold text-foreground">
                {Number(tournament.entry_fee) > 0 ? formatINR(tournament.entry_fee) : "Free"}
              </p>
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3" /> {booked}/{total} slots
              </span>
              <span className={total - booked > 0 ? "text-primary" : "text-red-300"}>
                {total - booked > 0 ? `${total - booked} left` : "Full"}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-accent shadow-[0_0_12px_hsl(192_100%_50%_/_0.7)]"
                style={{ width: `${fill}%` }}
              />
            </div>
          </div>
        </div>
      </Panel>
    </Link>
  );
}