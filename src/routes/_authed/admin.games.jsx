import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Gamepad2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import EmptyState, { LoadingBlock } from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import GameForm from "@/components/admin/GameForm";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { deleteGame } from "@/lib/fn-admin-content";

export const Route = createFileRoute("/_authed/admin/games")({
  component: AdminGames,
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);

function AdminGames() {
  const queryClient = useQueryClient();
  const remove = useServerFn(deleteGame);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-games"],
    queryFn: async () => asArray(await base44.entities.Game.list("sort_order", 50)),
  });

  async function removeRow(id) {
    try {
      await remove({ data: { gameId: id } });
      toast.success("Game deleted.");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not delete this game.");
    }
  }

  if (isLoading || !data) return <LoadingBlock label="Loading games" />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {data.length} games
        </p>
        <GameForm />
      </div>

      {data.length === 0 ? (
        <EmptyState
          icon={Gamepad2}
          title="No games yet"
          description="Add a game with its photo and it appears on the front page instantly."
        />
      ) : (
        <Panel className="divide-y divide-white/5 p-2">
          {data.map((row) => (
            <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="h-11 w-16 shrink-0 overflow-hidden rounded-md border border-white/10 bg-white/[0.03]">
                  {row.banner_url ? (
                    <Image src={row.banner_url} alt={row.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Gamepad2 className="h-4 w-4 text-muted-foreground/60" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">{row.name}</p>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
                    {row.slug} · {row.format === "tactical_fps" ? "Tactical FPS" : "Battle Royale"} · order {row.sort_order ?? 0}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <StatusBadge status={row.is_active === false ? "closed" : "approved"} label={row.is_active === false ? "Hidden" : "Visible"} />
                <GameForm game={row} />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => removeRow(row.id)}
                  className="h-7 border-red-500/30 bg-red-500/10 px-2 text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </Panel>
      )}
    </div>
  );
}