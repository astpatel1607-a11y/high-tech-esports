import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveTournament } from "@/lib/fn-admin-content";

const toLocalInput = (iso) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function TournamentForm({ tournament, games = [], configs = [], triggerLabel = "New tournament" }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveTournament);
  const [open, setOpen] = useState(false);
  const initialForm = () => ({
    name: tournament?.name || "",
    gameSlug: tournament?.game_slug || games[0]?.slug || "",
    description: tournament?.description || "",
    bannerUrl: tournament?.banner_url || "",
    matchFormat: tournament?.match_format || "",
    mapPool: tournament?.map_pool || "",
    rules: tournament?.rules || "",
    entryFee: String(tournament?.entry_fee ?? 0),
    prizePool: String(tournament?.prize_pool ?? 0),
    totalSlots: String(tournament?.total_slots ?? 16),
    startTime: toLocalInput(tournament?.start_time),
    registrationClosesAt: toLocalInput(tournament?.registration_closes_at),
    roomRevealAt: toLocalInput(tournament?.room_reveal_at),
    scoringConfigId: tournament?.scoring_config_id || "",
    status: tournament?.status || "upcoming",
    tieBreaker: tournament?.tie_breaker || "total_points",
    contactNote: tournament?.contact_note || "",
    published: Boolean(tournament?.published),
    featured: Boolean(tournament?.featured),
    registrationOpen: tournament?.registration_open !== false,
    paymentRequired: Boolean(tournament?.payment_required),
  });
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await save({
        data: {
          id: tournament?.id,
          name: form.name,
          gameSlug: form.gameSlug,
          gameName: games.find((game) => game.slug === form.gameSlug)?.name || form.gameSlug,
          description: form.description,
          bannerUrl: form.bannerUrl || games.find((game) => game.slug === form.gameSlug)?.banner_url || "",
          matchFormat: form.matchFormat,
          mapPool: form.mapPool,
          rules: form.rules,
          entryFee: Number(form.entryFee) || 0,
          prizePool: Number(form.prizePool) || 0,
          totalSlots: Number(form.totalSlots) || 1,
          startTime: form.startTime ? new Date(form.startTime).toISOString() : "",
          registrationClosesAt: form.registrationClosesAt ? new Date(form.registrationClosesAt).toISOString() : "",
          roomRevealAt: form.roomRevealAt ? new Date(form.roomRevealAt).toISOString() : "",
          scoringConfigId: form.scoringConfigId,
          status: form.status,
          tieBreaker: form.tieBreaker,
          contactNote: form.contactNote,
          published: form.published,
          featured: form.featured,
          registrationOpen: form.registrationOpen,
          paymentRequired: form.paymentRequired,
        },
      });
      toast.success(tournament ? "Tournament updated." : "Tournament created.");
      setOpen(false);
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not save this tournament.");
    } finally {
      setBusy(false);
    }
  }

  const gameConfigs = configs.filter((config) => config.game_slug === form.gameSlug);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (next) setForm(initialForm()); setOpen(next); }}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant={tournament ? "outline" : "default"}
          className={tournament ? "h-7 border-white/15 bg-white/5 px-2 text-[10px] uppercase tracking-[0.1em]" : "h-9 font-heading text-[10px] font-bold uppercase tracking-[0.14em]"}
        >
          {tournament ? "Edit" : <><Plus className="mr-1.5 h-3.5 w-3.5" /> {triggerLabel}</>}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto border-white/10 bg-[hsl(220_46%_7%)]">
        <DialogHeader>
          <DialogTitle className="font-heading text-sm uppercase tracking-[0.08em]">
            {tournament ? "Edit tournament" : "Create tournament"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Name</Label>
              <Input value={form.name} onChange={(event) => set("name", event.target.value)} maxLength={80} required placeholder="Winter Invitational" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Game</Label>
              <Select value={form.gameSlug} onValueChange={(value) => setForm((previous) => ({ ...previous, gameSlug: value, scoringConfigId: "", bannerUrl: previous.bannerUrl || games.find((game) => game.slug === value)?.banner_url || "" }))}>
                <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Pick a game" /></SelectTrigger>
                <SelectContent>
                  {games.map((game) => (
                    <SelectItem key={game.slug} value={game.slug}>{game.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Description</Label>
            <Textarea value={form.description} onChange={(event) => set("description", event.target.value)} rows={2} maxLength={1500} />
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Entry fee (₹)</Label>
              <Input value={form.entryFee} onChange={(event) => set("entryFee", event.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" className="h-9 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Prize pool (₹)</Label>
              <Input value={form.prizePool} onChange={(event) => set("prizePool", event.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" className="h-9 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Total slots</Label>
              <Input value={form.totalSlots} onChange={(event) => set("totalSlots", event.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" className="h-9 text-xs" />
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Starts</Label>
              <Input type="datetime-local" value={form.startTime} onChange={(event) => set("startTime", event.target.value)} className="h-9 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Registration closes</Label>
              <Input type="datetime-local" value={form.registrationClosesAt} onChange={(event) => set("registrationClosesAt", event.target.value)} className="h-9 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Room reveals</Label>
              <Input type="datetime-local" value={form.roomRevealAt} onChange={(event) => set("roomRevealAt", event.target.value)} className="h-9 text-xs" />
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Format</Label>
              <Input value={form.matchFormat} onChange={(event) => set("matchFormat", event.target.value)} maxLength={80} className="h-9 text-xs" placeholder="Best of 3" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Map pool</Label>
              <Input value={form.mapPool} onChange={(event) => set("mapPool", event.target.value)} maxLength={200} className="h-9 text-xs" placeholder="Erangel, Miramar" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Scoring profile</Label>
              <Select value={form.scoringConfigId || "none"} onValueChange={(value) => set("scoringConfigId", value === "none" ? "" : value)}>
                <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Default" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Game default</SelectItem>
                  {gameConfigs.map((config) => (
                    <SelectItem key={config.id} value={config.id}>{config.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Status</Label>
              <Select value={form.status} onValueChange={(value) => set("status", value)}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="live">Live</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Banner image URL</Label>
              <Input value={form.bannerUrl} onChange={(event) => set("bannerUrl", event.target.value)} maxLength={500} className="h-9 text-xs" placeholder="https://..." />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Rules</Label>
            <Textarea value={form.rules} onChange={(event) => set("rules", event.target.value)} rows={3} maxLength={4000} className="text-xs" placeholder="One entry per team. Emulators not allowed..." />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { key: "published", label: "Published" },
              { key: "featured", label: "Featured" },
              { key: "registrationOpen", label: "Registration open" },
              { key: "paymentRequired", label: "Payment required" },
            ].map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between rounded-lg border border-white/10 px-3 py-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
                <Switch checked={Boolean(form[key])} onCheckedChange={(value) => set(key, value)} />
              </div>
            ))}
          </div>

          <Button type="submit" disabled={busy || !form.gameSlug} className="h-10 w-full font-heading text-[10px] font-bold uppercase tracking-[0.14em]">
            {busy && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
            {tournament ? "Save changes" : "Create tournament"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}