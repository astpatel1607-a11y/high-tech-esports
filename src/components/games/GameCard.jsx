import { Link } from "@tanstack/react-router";
import { ChevronRight, Crosshair, Users } from "lucide-react";
import Panel from "@/components/common/Panel";
import { Image } from "@/components/ui/image";

const FALLBACK = {
  bgmi: "from-amber-500/25 via-secondary to-background",
  "free-fire-max": "from-rose-500/25 via-secondary to-background",
  valorant: "from-red-500/25 via-secondary to-background",
};

export default function GameCard({ game, tournamentCount = 0 }) {
  return (
    <Link to="/tournaments" search={{ game: game.slug }} className="group block">
      <Panel className="overflow-hidden p-0 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/40">
        <div className="relative h-36 overflow-hidden">
          {game.banner_url ? (
            <Image
              src={game.banner_url}
              alt={game.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className={`h-full w-full bg-gradient-to-br ${FALLBACK[game.slug] || "from-primary/25 via-secondary to-background"}`} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(220_46%_6%)] via-[hsl(220_46%_6%_/_0.2)] to-transparent" />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-foreground/90">
            <Crosshair className="h-3 w-3 text-primary" />
            {game.format === "tactical_fps" ? "Tactical FPS" : "Battle Royale"}
          </span>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-sm font-bold uppercase tracking-[0.1em] text-foreground">
              {game.name}
            </h3>
            <ChevronRight className="h-4 w-4 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            {tournamentCount} open tournament{tournamentCount === 1 ? "" : "s"}
          </p>
        </div>
      </Panel>
    </Link>
  );
}