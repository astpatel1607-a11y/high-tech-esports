import { useRef, useState } from "react";
import { Award, Download, Flame } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Image } from "@/components/ui/image";
import { LOGO_URL, initials } from "@/lib/brand";

function PlayerBlock({ label, icon: Icon, player, tone }) {
  return (
    <div className={`flex flex-col items-center rounded-xl border px-2 py-3 text-center ${tone}`}>
      <span className="flex items-center gap-1 font-heading text-[9px] font-bold uppercase tracking-[0.18em]">
        <Icon className="h-3 w-3" /> {label}
      </span>
      <span className="mt-2 flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/10 font-heading text-[11px] font-bold text-foreground">
        {initials(player.player_name)}
      </span>
      <p className="mt-1.5 line-clamp-2 font-heading text-[12px] font-extrabold uppercase leading-tight tracking-[0.04em] text-foreground">
        {player.player_name}
      </p>
      <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">{player.team_name}</p>
      <div className="mt-2 grid w-full grid-cols-3 gap-1">
        {[
          { key: "K", value: player.kills || 0 },
          { key: "DMG", value: player.damage || 0 },
          { key: "A", value: player.assists || 0 },
        ].map((cell) => (
          <div key={cell.key} className="rounded-md border border-white/10 bg-black/30 py-1">
            <p className="font-heading text-[11px] font-bold text-foreground">{cell.value}</p>
            <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted-foreground">{cell.key}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MvpPost({ tournament, match, stats = [] }) {
  const cardRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const mvp = stats.find((row) => row.is_mvp) || null;
  const topKills = stats.slice().sort((a, b) => Number(b.kills || 0) - Number(a.kills || 0))[0] || null;

  async function download(format) {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardRef.current, { backgroundColor: "#0a1020", scale: 2, useCORS: true });
      const dataUrl = canvas.toDataURL(format === "jpg" ? "image/jpeg" : "image/png", 0.95);
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `high-tech-esports-match-${match?.match_number || 1}-mvp.${format}`;
      link.click();
      toast.success(`Downloaded as ${format === "jpg" ? "JPG" : "PNG"}.`);
    } catch (error) {
      toast.error("Could not create the image. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!mvp && !topKills) {
    return (
      <EmptyState
        icon={Award}
        title="No MVP yet"
        description="Save a team's player stats and mark an MVP to build the post."
      />
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              className="h-8 border-primary/30 bg-primary/10 font-heading text-[10px] font-bold uppercase tracking-[0.12em] text-primary"
            >
              <Download className="mr-1 h-3.5 w-3.5" />
              {busy ? "Preparing" : "Download post"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => download("png")}>Download PNG</DropdownMenuItem>
            <DropdownMenuItem onClick={() => download("jpg")}>Download JPG</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div ref={cardRef} className="overflow-hidden rounded-2xl border border-primary/25 bg-[#0a1020]">
        <div className="border-b border-white/10 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-primary/80">Match highlights</p>
              <h3 className="mt-0.5 font-heading text-sm font-extrabold uppercase leading-tight tracking-[0.04em] text-foreground">
                {tournament?.name || "Tournament"}
              </h3>
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                Match {match?.match_number || 1}
                {match?.map ? ` · ${match.map}` : ""}
              </p>
            </div>
            <Image
              src={LOGO_URL}
              alt="High Tech Esports"
              fittingType="fit"
              className="h-10 w-10 shrink-0 rounded-lg ring-1 ring-primary/30"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 p-3">
          {mvp && (
            <PlayerBlock
              label="MVP"
              icon={Award}
              player={mvp}
              tone="border-amber-400/60 bg-amber-400/10 text-amber-300"
            />
          )}
          {topKills && (
            <PlayerBlock
              label="Most kills"
              icon={Flame}
              player={topKills}
              tone="border-primary/50 bg-primary/10 text-primary"
            />
          )}
        </div>

        <p className="px-3 pb-3 text-center font-mono text-[8px] uppercase tracking-[0.18em] text-muted-foreground">
          High Tech Esports · hitech-arena-hub.base44.app
        </p>
      </div>
    </div>
  );
}