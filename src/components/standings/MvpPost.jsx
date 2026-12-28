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

const rank = (index) =>
  index === 0
    ? "border-amber-400/60 bg-amber-400/15 text-amber-300"
    : index === 1
      ? "border-slate-300/40 bg-slate-300/10 text-slate-200"
      : index === 2
        ? "border-orange-400/40 bg-orange-400/10 text-orange-300"
        : "border-white/10 bg-white/[0.04] text-muted-foreground";

function StatChip({ label, value }) {
  return (
    <div className="rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5 text-center">
      <p className="font-heading text-[10px] font-bold leading-tight text-foreground">{value}</p>
      <p className="font-mono text-[7px] uppercase tracking-[0.1em] text-muted-foreground">{label}</p>
    </div>
  );
}

function PlayerRow({ index, player, isMvp, isTopKills }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 ${
        isMvp ? "border-amber-400/50 bg-amber-400/[0.08]" : "border-white/10 bg-white/[0.03]"
      }`}
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-heading text-[11px] font-bold ${rank(index)}`}
      >
        {index + 1}
      </span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 font-heading text-[10px] font-bold text-foreground">
        {initials(player.player_name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-heading text-[12px] font-extrabold uppercase leading-tight tracking-[0.03em] text-foreground">
          {player.player_name}
        </p>
        <p className="truncate font-mono text-[8px] uppercase tracking-[0.1em] text-muted-foreground">
          {player.team_name}
        </p>
        <div className="mt-1 flex flex-wrap gap-1">
          {isMvp && (
            <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/50 bg-amber-400/15 px-1 py-0.5 font-heading text-[7px] font-bold uppercase tracking-[0.12em] text-amber-300">
              <Award className="h-2 w-2" /> MVP
            </span>
          )}
          {isTopKills && (
            <span className="inline-flex items-center gap-0.5 rounded border border-primary/40 bg-primary/15 px-1 py-0.5 font-heading text-[7px] font-bold uppercase tracking-[0.12em] text-primary">
              <Flame className="h-2 w-2" /> Most kills
            </span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 gap-1">
        <StatChip label="K" value={player.kills || 0} />
        <StatChip label="DMG" value={player.damage || 0} />
        <StatChip label="A" value={player.assists || 0} />
      </div>
    </div>
  );
}

export default function MvpPost({ tournament, match, stats = [] }) {
  const cardRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const ranked = stats
    .slice()
    .sort(
      (a, b) =>
        Number(b.kills || 0) - Number(a.kills || 0) ||
        Number(b.damage || 0) - Number(a.damage || 0) ||
        Number(b.assists || 0) - Number(a.assists || 0),
    )
    .slice(0, 5);

  const mvp = ranked.find((row) => row.is_mvp) || ranked[0] || null;
  const topKills = ranked[0] || null;

  async function download(format) {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardRef.current, { backgroundColor: "#0a1020", scale: 2, useCORS: true });
      const dataUrl = canvas.toDataURL(format === "jpg" ? "image/jpeg" : "image/png", 0.95);
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `high-tech-esports-match-${match?.match_number || 1}-top5.${format}`;
      link.click();
      toast.success(`Downloaded as ${format === "jpg" ? "JPG" : "PNG"}.`);
    } catch (error) {
      toast.error("Could not create the image. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!ranked.length) {
    return (
      <EmptyState
        icon={Award}
        title="No player stats yet"
        description="Save player stats for this match and the top 5 post is built automatically."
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
              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-primary/80">Top 5 players</p>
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

        <div className="space-y-1.5 p-3">
          {ranked.map((player, index) => (
            <PlayerRow
              key={`${player.id || player.player_name}-${index}`}
              index={index}
              player={player}
              isMvp={mvp === player}
              isTopKills={topKills === player}
            />
          ))}
        </div>

        <p className="px-3 pb-3 text-center font-mono text-[8px] uppercase tracking-[0.18em] text-muted-foreground">
          High Tech Esports · hitech-arena-hub.base44.app
        </p>
      </div>
    </div>
  );
}