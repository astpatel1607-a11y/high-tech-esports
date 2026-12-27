import { Link } from "@tanstack/react-router";
import { Trophy } from "lucide-react";
import Panel from "@/components/common/Panel";
import SectionHeader from "@/components/common/SectionHeader";

const RANK_STYLES = [
  "border-amber-400/50 bg-amber-400/15 text-amber-300",
  "border-slate-300/40 bg-slate-300/10 text-slate-200",
  "border-orange-400/40 bg-orange-400/10 text-orange-300",
];

export default function TopTeamsPanel({ teams = [] }) {
  return (
    <section>
      <SectionHeader title="Top teams" subtitle="Ranked by verified points" actionTo="/leaderboards" actionLabel="Leaderboard" />
      <Panel className="divide-y divide-white/5 p-2">
        {teams.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">No verified results yet.</p>
        )}
        {teams.map((team, index) => (
          <Link
            key={team.id}
            to="/teams/$teamId"
            params={{ teamId: team.id }}
            className="flex items-center gap-3 rounded-xl px-2.5 py-3 transition-colors hover:bg-white/5"
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-heading text-[11px] font-bold ${
                RANK_STYLES[index] || "border-white/10 bg-white/5 text-muted-foreground"
              }`}
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-heading text-[12px] font-bold uppercase tracking-[0.06em] text-foreground">
                {team.name}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {team.tag} · {team.wins} wins
              </p>
            </div>
            <div className="text-right">
              <p className="flex items-center gap-1 font-heading text-sm font-bold text-primary">
                <Trophy className="h-3.5 w-3.5" />
                {team.points}
              </p>
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">points</p>
            </div>
          </Link>
        ))}
      </Panel>
    </section>
  );
}