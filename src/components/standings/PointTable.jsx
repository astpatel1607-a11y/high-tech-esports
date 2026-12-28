import EmptyState from "@/components/common/EmptyState";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LOGO_URL, initials } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { Download, Trophy } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const MEDALS = {
  1: {
    card: "border-amber-400/60 bg-amber-400/10",
    accent: "text-amber-300",
    badge: "border-amber-400/60 bg-amber-400/15 text-amber-200",
    label: "1ST",
    pad: "pt-5",
  },
  2: {
    card: "border-slate-300/40 bg-slate-300/10",
    accent: "text-slate-200",
    badge: "border-slate-300/40 bg-slate-300/15 text-slate-100",
    label: "2ND",
    pad: "pt-3",
  },
  3: {
    card: "border-orange-400/50 bg-orange-400/10",
    accent: "text-orange-300",
    badge: "border-orange-400/50 bg-orange-400/15 text-orange-200",
    label: "3RD",
    pad: "pt-3",
  },
};

function PodiumCard({ row, place }) {
  const style = MEDALS[place];
  return (
    <div className={cn("flex flex-col items-center rounded-xl border px-2 pb-2 text-center", style.card, style.pad)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 font-heading text-[10px] font-bold text-foreground">
        {initials(row.team_name)}
      </span>
      <p className="mt-1.5 line-clamp-2 font-heading text-[10px] font-bold uppercase leading-tight tracking-[0.04em] text-foreground">
        {row.team_name}
      </p>
      <span className="mt-1 rounded-md border border-white/15 bg-black/30 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
        {row.kills} KILLS
      </span>
      <p className={cn("mt-1 font-heading text-sm font-extrabold", style.accent)}>{row.total_points} PTS</p>
      <span
        className={cn(
          "mt-1 w-full rounded-md border py-0.5 font-heading text-[9px] font-bold uppercase tracking-[0.18em]",
          style.badge,
        )}
      >
        {style.label}
      </span>
    </div>
  );
}

export default function PointTable({ rows = [], tournament, gameName }) {
  const cardRef = useRef(null);
  const [busy, setBusy] = useState(false);

  async function download(format) {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#0a1020",
        scale: 2,
        useCORS: true,
      });
      const isJpg = format === "jpg";
      const dataUrl = canvas.toDataURL(isJpg ? "image/jpeg" : "image/png", 0.95);
      const name = (tournament?.name || "overall-standings")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `high-tech-esports-${name}.${format}`;
      link.click();
      toast.success(`Downloaded as ${isJpg ? "JPG" : "PNG"}.`);
    } catch (error) {
      toast.error("Could not create the image. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!rows.length) {
    return (
      <EmptyState
        icon={Trophy}
        title="No standings yet"
        description="Enter points for a match, then generate the overall standings."
      />
    );
  }

  const top3 = rows.slice(0, 3);
  const rest = rows.slice(3);
  const podium = [top3[1], top3[0], top3[2]].filter(Boolean);
  const placeOf = (row) => top3.findIndex((team) => team === row) + 1;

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
              {busy ? "Preparing" : "Download"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => download("png")}>Download PNG</DropdownMenuItem>
            <DropdownMenuItem onClick={() => download("jpg")}>Download JPG</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div ref={cardRef} className="overflow-hidden rounded-2xl border border-primary/25 bg-[#0a1020]">
        <div className="relative space-y-3 border-b border-white/10 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 px-4 py-4">
          <div className="flex items-start justify-end">
            <Image
              src={LOGO_URL}
              alt="High Tech Esports"
              fittingType="fit"
              className="h-10 w-10 shrink-0 rounded-lg ring-1 ring-primary/30"
            />
          </div>
          <div className="text-center">
            <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-primary/80">
              High Tech Esports presents
            </p>
            <h3 className="mt-1 font-heading text-base font-extrabold uppercase leading-tight tracking-[0.04em] text-foreground">
              {tournament?.name || "Overall Standings"}
            </h3>
            <span className="mt-2 inline-block rounded-md border border-primary/40 bg-primary/15 px-3 py-0.5 font-heading text-[10px] font-bold uppercase tracking-[0.22em] text-primary">
              Overall standings
            </span>
            {gameName && (
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">{gameName}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 items-end gap-2 px-3 pt-4">
          {podium.map((row) => (
            <PodiumCard key={row.team_id || row.team_name} row={row} place={placeOf(row)} />
          ))}
        </div>

        {rest.length > 0 && (
          <div className="mt-4 overflow-x-auto px-3 pb-3">
            <table className="w-full min-w-[480px] border-collapse text-left">
              <thead>
                <tr className="bg-white/[0.06] font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                  <th className="rounded-l-md px-2 py-2 font-medium">#</th>
                  <th className="px-2 py-2 font-medium">Team</th>
                  <th className="px-2 py-2 text-center font-medium">M</th>
                  <th className="px-2 py-2 text-center font-medium">Booyah</th>
                  <th className="px-2 py-2 text-center font-medium">Place</th>
                  <th className="px-2 py-2 text-center font-medium">Finishes</th>
                  <th className="rounded-r-md px-2 py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {rest.map((row) => (
                  <tr key={row.team_id || row.team_name} className="border-b border-white/5 last:border-0">
                    <td className="px-2 py-2">
                      <span className="flex h-6 w-7 items-center justify-center rounded-md border border-primary/30 bg-primary/10 font-heading text-[10px] font-bold text-primary">
                        {String(row.rank).padStart(2, "0")}
                      </span>
                    </td>
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5 font-heading text-[9px] font-bold text-muted-foreground">
                          {initials(row.team_name)}
                        </span>
                        <span className="font-heading text-[11px] font-bold uppercase tracking-[0.04em] text-foreground">
                          {row.team_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-2 text-center font-mono text-xs text-muted-foreground">{row.matches}</td>
                    <td className="px-2 py-2 text-center font-mono text-xs text-foreground">{row.wins}</td>
                    <td className="px-2 py-2 text-center font-mono text-xs text-foreground">{row.placement_points}</td>
                    <td className="px-2 py-2 text-center font-mono text-xs text-foreground">{row.kills}</td>
                    <td className="px-2 py-2 text-right font-heading text-sm font-extrabold text-primary">
                      {row.total_points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}