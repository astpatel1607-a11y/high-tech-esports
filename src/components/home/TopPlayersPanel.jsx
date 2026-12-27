import { Crosshair, Star } from "lucide-react";
import Panel from "@/components/common/Panel";
import SectionHeader from "@/components/common/SectionHeader";

export default function TopPlayersPanel({ players = [] }) {
  return (
    <section>
      <SectionHeader title="Top players" subtitle="Fraggers and MVPs" actionTo="/leaderboards" actionLabel="Leaderboard" />
      <Panel className="divide-y divide-white/5 p-2">
        {players.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">Player stats appear after the first verified result.</p>
        )}
        {players.map((player, index) => (
          <div key={player.id} className="flex items-center gap-3 rounded-xl px-2.5 py-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 font-heading text-[11px] font-bold text-muted-foreground">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-heading text-[12px] font-bold uppercase tracking-[0.06em] text-foreground">
                {player.name}
              </p>
              <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {player.team} · {player.game}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="flex items-center gap-1 font-heading text-sm font-bold text-foreground">
                  <Crosshair className="h-3.5 w-3.5 text-primary" />
                  {player.kills}
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">kills</p>
              </div>
              <div className="text-right">
                <p className="flex items-center gap-1 font-heading text-sm font-bold text-amber-300">
                  <Star className="h-3.5 w-3.5" />
                  {player.mvps}
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">mvp</p>
              </div>
            </div>
          </div>
        ))}
      </Panel>
    </section>
  );
}