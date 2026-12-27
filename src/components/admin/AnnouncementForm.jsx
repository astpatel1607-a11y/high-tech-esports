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
import { saveAnnouncement } from "@/lib/fn-admin-content";

export default function AnnouncementForm({ announcement, tournaments = [], triggerLabel = "New announcement" }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveAnnouncement);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(announcement?.title || "");
  const [body, setBody] = useState(announcement?.body || "");
  const [type, setType] = useState(announcement?.type || "general");
  const [tournamentId, setTournamentId] = useState(announcement?.tournament_id || "none");
  const [pinned, setPinned] = useState(Boolean(announcement?.pinned));
  const [published, setPublished] = useState(announcement?.published !== false);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await save({
        data: {
          id: announcement?.id,
          title,
          body,
          type,
          tournamentId: tournamentId === "none" ? "" : tournamentId,
          pinned,
          published,
        },
      });
      toast.success(announcement ? "Announcement updated." : "Announcement published.");
      setOpen(false);
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not save this announcement.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (next) {
        setTitle(announcement?.title || ""); setBody(announcement?.body || "");
        setType(announcement?.type || "general"); setTournamentId(announcement?.tournament_id || "none");
        setPinned(Boolean(announcement?.pinned)); setPublished(announcement?.published !== false);
      }
      setOpen(next);
    }}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          className={announcement ? "h-7 border-white/15 bg-white/5 px-2 text-[10px] uppercase tracking-[0.1em]" : "h-9 font-heading text-[10px] font-bold uppercase tracking-[0.14em]"}
          variant={announcement ? "outline" : "default"}
        >
          {announcement ? "Edit" : <><Plus className="mr-1.5 h-3.5 w-3.5" /> {triggerLabel}</>}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto border-white/10 bg-[hsl(220_46%_7%)]">
        <DialogHeader>
          <DialogTitle className="font-heading text-sm uppercase tracking-[0.08em]">
            {announcement ? "Edit announcement" : "New announcement"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Title</Label>
            <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} required placeholder="Room details released" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Message</Label>
            <Textarea value={body} onChange={(event) => setBody(event.target.value)} rows={4} maxLength={1500} required placeholder="All captains must join the lobby 10 minutes early." />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="match">Match</SelectItem>
                  <SelectItem value="room_details">Room details</SelectItem>
                  <SelectItem value="update">Update</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Tournament</Label>
              <Select value={tournamentId} onValueChange={setTournamentId}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {tournaments.map((row) => (
                    <SelectItem key={row.id} value={row.id}>{row.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/10 px-3 py-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Pin to top</span>
            <Switch checked={pinned} onCheckedChange={setPinned} />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/10 px-3 py-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Published</span>
            <Switch checked={published} onCheckedChange={setPublished} />
          </div>
          <Button type="submit" disabled={busy} className="h-10 w-full font-heading text-[10px] font-bold uppercase tracking-[0.14em]">
            {busy && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
            {announcement ? "Save changes" : "Publish"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}