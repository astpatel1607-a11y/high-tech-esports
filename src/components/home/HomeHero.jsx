import { Link } from "@tanstack/react-router";
import { ArrowRight, Radio } from "lucide-react";
import Panel from "@/components/common/Panel";
import { Image } from "@/components/ui/image";
import { LOGO_URL } from "@/lib/brand";

export default function HomeHero({ firstName, liveCount = 0 }) {
  return (
    <Panel glow className="relative overflow-hidden p-0">
      <div className="pointer-events-none absolute inset-0 tech-grid opacity-50" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary/25 blur-[90px]" aria-hidden="true" />
      <Image
        src={LOGO_URL}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 right-2 hidden h-60 w-60 rounded-full opacity-25 sm:block"
      />

      <div className="relative p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-primary">
            Premium Lobbies
          </span>
          {liveCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-red-300">
              <Radio className="h-3 w-3 animate-pulse-glow" />
              {liveCount} live now
            </span>
          )}
        </div>

        <h1 className="mt-5 max-w-xl font-heading text-2xl font-extrabold uppercase leading-tight tracking-[0.04em] text-foreground text-glow sm:text-4xl">
          Welcome back, {firstName}
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          Book your slot, lock your roster and climb the HIGH TECH leaderboards across BGMI, Free Fire
          MAX and Valorant.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link
            to="/tournaments"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-primary-foreground transition-all hover:shadow-[0_0_36px_-6px_hsl(192_100%_50%_/_0.8)]"
          >
            Browse tournaments
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/leaderboards"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            View leaderboards
          </Link>
        </div>
      </div>
    </Panel>
  );
}