import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createScoringProfile } from "@/lib/fn-admin-scoring";

export default function CreateScoringProfile({ games }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [gameId, setGameId] = useState("");
  const [busy, setBusy] = useState(false);
  const create = useServerFn(createScoringProfile);
  const client = useQueryClient();
  async function submit(event) {
    event.preventDefault(); setBusy(true);
    try { await create({ data: { name, gameId } }); await client.invalidateQueries(); setOpen(false); setName(""); setGameId(""); toast.success("Scoring profile created. Edit its points below."); }
    catch (error) { toast.error(error.message); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button disabled={!games.length}>Add scoring profile</Button></DialogTrigger>
    <DialogContent><DialogHeader><DialogTitle>New scoring profile</DialogTitle></DialogHeader>
      <form className="space-y-4" onSubmit={submit}>
        <div className="space-y-2"><Label htmlFor="scoring-name">Profile name</Label><Input id="scoring-name" value={name} onChange={(event) => setName(event.target.value)} required minLength={3} maxLength={80} /></div>
        <div className="space-y-2"><Label>Game</Label><Select value={gameId} onValueChange={setGameId}><SelectTrigger><SelectValue placeholder="Choose game" /></SelectTrigger><SelectContent>{games.map((game) => <SelectItem key={game.id} value={game.id}>{game.name}</SelectItem>)}</SelectContent></Select></div>
        <Button type="submit" disabled={busy || !gameId}>{busy ? "Creating..." : "Create profile"}</Button>
      </form>
    </DialogContent>
  </Dialog>;
}