import { Link } from "@tanstack/react-router";
import { Shield, Trophy, Users } from "lucide-react";
import Panel from "@/components/common/Panel";

export default function TeamCard({ team, points = 0, gameName }) {
  const members = team.members || [];
  return (
    <Link to="/teams/$teamId" params={{ teamId: team.id }} className="group block h-full">
      <Panel className="flex h-full flex-col p-4 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/40">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 font-heading text-[12px] font-bold text-primary">
            {team.tag || team.name?.slice(0, 3).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-heading text-[13px] font-bold uppercase tracking-[0.05em] text-foreground">
              {team.name}
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
              {gameName || team.game_slug} · {members.length} players
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            <Users className="h-3 w-3" /> {team.captain_name || "Captain TBA"}
          </p>
          <p className="flex items-center gap-1 font-heading text-sm font-bold text-primary">
            <Trophy className="h-3.5 w-3.5" /> {points}
          </p>
        </div>
        <p className="mt-1 flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
          <Shield className="h-2.5 w-2.5" /> verified points
        </p>
      </Panel>
    </Link>
  );
}