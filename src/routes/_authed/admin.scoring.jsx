import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Crosshair, Gamepad2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import SectionHeader from "@/components/common/SectionHeader";
import { LoadingBlock } from "@/components/common/EmptyState";
import ScoringConfigCard from "@/components/admin/ScoringConfigCard";
import { fetchGames } from "@/lib/queries";

export const Route = createFileRoute("/_authed/admin/scoring")({
  component: AdminScoring,
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);

function AdminScoring() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-scoring"],
    queryFn: async () => {
      const [configs, games] = await Promise.all([
        base44.entities.ScoringConfig.list({ limit: 50 }),
        fetchGames(),
      ]);
      return { configs: asArray(configs), games };
    },
  });

  if (isLoading || !data) return <LoadingBlock label="Loading scoring profiles" />;

  return (
    <div className="space-y-6">
      <section>
        <SectionHeader title="Scoring profiles" subtitle="Points are recalculated from these rules the moment you save" />
        <div className="space-y-3">
          {data.configs.map((config) => (
            <ScoringConfigCard key={config.id} config={config} />
          ))}
          {data.configs.length === 0 && (
            <Panel className="p-5 text-sm text-muted-foreground">No scoring profiles found.</Panel>
          )}
        </div>
      </section>

      <section>
        <SectionHeader title="Supported titles" subtitle="Add a game record to expand the circuit" />
        <div className="grid gap-3 sm:grid-cols-3">
          {data.games.map((game) => (
            <Panel key={game.id} className="p-3">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-4 w-4 text-primary" />
                <p className="font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-foreground">{game.name}</p>
              </div>
              <p className="mt-1 flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                <Crosshair className="h-2.5 w-2.5" />
                {game.format === "tactical_fps" ? "Tactical FPS" : "Battle Royale"} · {game.slug}
              </p>
            </Panel>
          ))}
        </div>
      </section>
    </div>
  );
}