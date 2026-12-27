import { Trophy } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import { Link } from "@tanstack/react-router";

const rankClass = (rank) => {
  if (rank === 1) return "border-amber-400/50 bg-amber-400/15 text-amber-300";
  if (rank === 2) return "border-slate-300/40 bg-slate-300/10 text-slate-200";
  if (rank === 3) return "border-orange-400/40 bg-orange-400/10 text-orange-300";
  return "border-white/10 bg-white/5 text-muted-foreground";
};

export default function StandingsTable({ rows = [], type = "battle_royale", emptyText }) {
  if (!rows.length) {
    return <EmptyState icon={Trophy} title="No standings yet" description={emptyText || "Standings appear as soon as an admin publishes verified results."} />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-left">
        <thead>
          <tr className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            <th className="px-2 py-2 font-medium">Rank</th>
            <th className="px-2 py-2 font-medium">Team</th>
            <th className="px-2 py-2 text-center font-medium">M</th>
            <th className="px-2 py-2 text-center font-medium">{type === "tactical_fps" ? "Series" : "Wins"}</th>
            <th className="px-2 py-2 text-center font-medium">Kills</th>
            {type !== "tactical_fps" && <th className="px-2 py-2 text-center font-medium">Place</th>}
            <th className="px-2 py-2 text-right font-medium">Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.team_id || row.team_name} className="border-t border-white/5 transition-colors hover:bg-white/[0.03]">
              <td className="px-2 py-2.5">
                <span className={`flex h-6 w-6 items-center justify-center rounded-md border font-heading text-[10px] font-bold ${rankClass(row.rank)}`}>
                  {row.rank}
                </span>
              </td>
              <td className="px-2 py-2.5">
                {row.team_id ? (
                  <Link
                    to="/teams/$teamId"
                    params={{ teamId: row.team_id }}
                    className="font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground hover:text-primary"
                  >
                    {row.team_name}
                  </Link>
                ) : (
                  <span className="font-heading text-[11px] font-bold uppercase tracking-[0.05em]">{row.team_name}</span>
                )}
              </td>
              <td className="px-2 py-2.5 text-center font-mono text-xs text-muted-foreground">{row.matches}</td>
              <td className="px-2 py-2.5 text-center font-mono text-xs text-foreground">{row.wins}</td>
              <td className="px-2 py-2.5 text-center font-mono text-xs text-foreground">{row.kills}</td>
              {type !== "tactical_fps" && (
                <td className="px-2 py-2.5 text-center font-mono text-xs text-muted-foreground">{row.placement_points}</td>
              )}
              <td className="px-2 py-2.5 text-right font-heading text-sm font-bold text-primary">{row.total_points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}