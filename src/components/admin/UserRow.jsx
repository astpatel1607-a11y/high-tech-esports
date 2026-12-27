import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Award, Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { awardAchievement, updateUserAccess } from "@/lib/fn-admin";

export default function UserRow({ member, games = [] }) {
  const queryClient = useQueryClient();
  const update = useServerFn(updateUserAccess);
  const award = useServerFn(awardAchievement);
  const [busy, setBusy] = useState("");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gameSlug, setGameSlug] = useState(games[0]?.slug || "");
  const suspended = Boolean(member.suspended);

  async function patch(data, key) {
    setBusy(key);
    try {
      await update({ data: { userId: member.id, ...data } });
      toast.success("User updated.");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not update this user.");
    } finally {
      setBusy("");
    }
  }

  async function giveAward(event) {
    event.preventDefault();
    setBusy("award");
    try {
      await award({
        data: { userId: member.id, playerName: member.full_name || member.email, title, description, gameSlug },
      });
      toast.success("Achievement awarded.");
      setOpen(false);
      setTitle("");
      setDescription("");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not award this achievement.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-3">
      <div className="min-w-0">
        <p className="truncate font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
          {member.full_name || "Unnamed player"}
        </p>
        <p className="truncate font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">{member.email}</p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Select disabled={Boolean(busy)} value={member.role || "user"} onValueChange={(role) => { if (role !== "admin" || window.confirm("Admins can see and change all data and manage users. Grant admin access?")) patch({ role }, "role"); }}>
          <SelectTrigger className="h-8 w-[110px] text-[11px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">Player</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>

        <Button
          size="sm"
          variant="outline"
          disabled={Boolean(busy)}
          onClick={() => patch({ suspended: !suspended }, "suspend")}
          className={`h-8 border-white/15 bg-white/5 font-heading text-[10px] font-bold uppercase tracking-[0.12em] ${suspended ? "text-emerald-300" : "text-red-300"}`}
        >
          {busy === "suspend" ? (
            <Loader2 className="mr-1 h-3 w-3 animate-spin" />
          ) : suspended ? (
            <ShieldCheck className="mr-1 h-3 w-3" />
          ) : (
            <ShieldOff className="mr-1 h-3 w-3" />
          )}
          {suspended ? "Reactivate" : "Suspend"}
        </Button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="h-8 border-amber-400/30 bg-amber-400/10 font-heading text-[10px] font-bold uppercase tracking-[0.12em] text-amber-300">
              <Award className="mr-1 h-3 w-3" /> Award
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm border-white/10 bg-[hsl(220_46%_7%)]">
            <DialogHeader>
              <DialogTitle className="font-heading text-sm uppercase tracking-[0.08em]">Award achievement</DialogTitle>
            </DialogHeader>
            <form onSubmit={giveAward} className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Title</Label>
                <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Season MVP" maxLength={60} required />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Description</Label>
                <Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={2} maxLength={200} placeholder="Top fragger of the winter split" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Game</Label>
                <Select value={gameSlug} onValueChange={setGameSlug}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Pick a game" /></SelectTrigger>
                  <SelectContent>
                    {games.map((game) => (
                      <SelectItem key={game.id} value={game.slug}>{game.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" disabled={busy === "award"} className="h-9 w-full font-heading text-[10px] font-bold uppercase tracking-[0.14em]">
                {busy === "award" && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />} Award achievement
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}