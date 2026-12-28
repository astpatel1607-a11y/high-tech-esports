import { Award } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import { initials } from "@/lib/brand";

export default function MatchStatsList({ stats = [] }) {
  if (!stats.length) {
    return (
      <EmptyState
        icon={Award}
        title="No player stats yet"
        description="Save a team's stats to see every player's kills, damage and assists here."
      />
    );
  }

  const teams = [];
  stats.forEach((row) => {
    const key = row.team_id || row.team_name;
    let group = teams.find((entry) => entry.key === key);
    if (!group) {
      group = { key, team_name: row.team_name || "Team", players: [] };
      teams.push(group);
    }
    group.players.push(row);
  });

  return (
    <div className="space-y-3">
      {teams.map((group) => (
        <div key={group.key} className="rounded-xl border border-white/10 bg-white/[0.02] p-2">
          <p className="px-1 pb-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.1em] text-primary">
            {group.team_name}
          </p>
          <div className="grid grid-cols-[1.6fr_repeat(3,0.7fr)_auto] items-center gap-1.5 px-1 pb-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            <span>Player</span>
            <span className="text-center">K</span>
            <span className="text-center">Dmg</span>
            <span className="text-center">A</span>
            <span className="w-6" />
          </div>
          {group.players
            .slice()
            .sort((a, b) => Number(b.kills || 0) - Number(a.kills || 0))
            .map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-[1.6fr_repeat(3,0.7fr)_auto] items-center gap-1.5 border-t border-white/5 px-1 py-1.5"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5 font-heading text-[9px] font-bold text-muted-foreground">
                    {initials(row.player_name)}
                  </span>
                  <span className="truncate font-heading text-[11px] font-bold uppercase tracking-[0.04em] text-foreground">
                    {row.player_name}
                  </span>
                </span>
                <span className="text-center font-mono text-xs text-foreground">{row.kills || 0}</span>
                <span className="text-center font-mono text-xs text-muted-foreground">{row.damage || 0}</span>
                <span className="text-center font-mono text-xs text-muted-foreground">{row.assists || 0}</span>
                <span className="flex w-6 justify-end">
                  {row.is_mvp && <Award className="h-3.5 w-3.5 text-amber-300" />}
                </span>
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}