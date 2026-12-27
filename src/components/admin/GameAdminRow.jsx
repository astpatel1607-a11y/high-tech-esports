import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import GameForm from "@/components/admin/GameForm";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { deleteGame } from "@/lib/fn-admin-content";

export default function GameAdminRow({ game }) {
  const client = useQueryClient();
  const remove = useServerFn(deleteGame);
  const [busy, setBusy] = useState(false);
  async function deleteRow() {
    if (!window.confirm(`Delete ${game.name}?`)) return;
    setBusy(true);
    try { await remove({ data: { gameId: game.id } }); await client.invalidateQueries(); toast.success("Game deleted."); }
    catch (error) { toast.error(error.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-3">
      <div className="flex min-w-0 items-center gap-3">
        <Image src={game.banner_url} alt={game.name} className="h-16 w-24 shrink-0 rounded-lg" />
        <div><h2 className="font-heading text-sm font-bold">{game.name}</h2><p className="text-xs text-muted-foreground">{game.format === "tactical_fps" ? "Tactical FPS" : "Battle Royale"} · Order {game.sort_order || 0}</p></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={game.is_active === false ? "closed" : "approved"} label={game.is_active === false ? "Hidden" : "Visible"} />
        <GameForm game={game} />
        <Button variant="outline" size="sm" disabled={busy} onClick={deleteRow} aria-label={`Delete ${game.name}`}><Trash2 className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}