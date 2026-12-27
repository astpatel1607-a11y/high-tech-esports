import { Star } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";

const rankClass = (rank) => {
  if (rank === 1) return "border-amber-400/50 bg-amber-400/15 text-amber-300";
  if (rank === 2) return "border-slate-300/40 bg-slate-300/10 text-slate-200";
  if (rank === 3) return "border-orange-400/40 bg-orange-400/10 text-orange-300";
  return "border-white/10 bg-white/5 text-muted-foreground";
};

export default function PlayerTable({ rows = [], showMvp = true }) {
  if (!rows.length) {
    return <EmptyState icon={Star} title="No player stats yet" description="Player statistics appear after an admin publishes verified match results." />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-left">
        <thead>
          <tr className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            <th className="px-2 py-2 font-medium">Rank</th>
            <th className="px-2 py-2 font-medium">Player</th>
            <th className="px-2 py-2 font-medium">Team</th>
            <th className="px-2 py-2 text-center font-medium">M</th>
            <th className="px-2 py-2 text-center font-medium">K</th>
            <th className="px-2 py-2 text-center font-medium">D</th>
            <th className="px-2 py-2 text-center font-medium">A</th>
            {showMvp && <th className="px-2 py-2 text-center font-medium">MVP</th>}
            <th className="px-2 py-2 text-right font-medium">K/D</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.player_name}-${row.team_id}`} className="border-t border-white/5 transition-colors hover:bg-white/[0.03]">
              <td className="px-2 py-2.5">
                <span className={`flex h-6 w-6 items-center justify-center rounded-md border font-heading text-[10px] font-bold ${rankClass(row.rank)}`}>
                  {row.rank}
                </span>
              </td>
              <td className="px-2 py-2.5 font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
                {row.player_name}
              </td>
              <td className="px-2 py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{row.team_name}</td>
              <td className="px-2 py-2.5 text-center font-mono text-xs text-muted-foreground">{row.matches}</td>
              <td className="px-2 py-2.5 text-center font-mono text-xs text-foreground">{row.kills}</td>
              <td className="px-2 py-2.5 text-center font-mono text-xs text-muted-foreground">{row.deaths}</td>
              <td className="px-2 py-2.5 text-center font-mono text-xs text-muted-foreground">{row.assists}</td>
              {showMvp && (
                <td className="px-2 py-2.5 text-center font-mono text-xs text-amber-300">{row.mvps}</td>
              )}
              <td className="px-2 py-2.5 text-right font-heading text-sm font-bold text-primary">{row.kd}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}