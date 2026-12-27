import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Image } from "@/components/ui/image";
import { saveGame } from "@/lib/fn-admin-content";

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function GameForm({ game, triggerLabel = "Add game" }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveGame);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(game?.name || "");
  const [slug, setSlug] = useState(game?.slug || "");
  const [shortName, setShortName] = useState(game?.short_name || "");
  const [format, setFormat] = useState(game?.format || "battle_royale");
  const [tagline, setTagline] = useState(game?.tagline || "");
  const [bannerUrl, setBannerUrl] = useState(game?.banner_url || "");
  const [sortOrder, setSortOrder] = useState(String(game?.sort_order ?? 0));
  const [isActive, setIsActive] = useState(game?.is_active !== false);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  async function uploadBanner(file) {
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setBannerUrl(file_url);
      toast.success("Photo uploaded.");
    } catch (error) {
      toast.error("Could not upload that photo. Try a smaller image.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    const finalSlug = slugify(slug || name);
    setBusy(true);
    try {
      await save({
        data: {
          id: game?.id,
          name,
          slug: finalSlug,
          shortName,
          format,
          tagline,
          bannerUrl,
          sortOrder: Number(sortOrder) || 0,
          isActive,
        },
      });
      toast.success(game ? "Game updated." : "Game added.");
      setOpen(false);
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not save this game.");
    } finally {
      setBusy(false);
    }
  }

  function changeOpen(next) {
    if (next) {
      setName(game?.name || ""); setSlug(game?.slug || "");
      setShortName(game?.short_name || ""); setFormat(game?.format || "battle_royale");
      setTagline(game?.tagline || ""); setBannerUrl(game?.banner_url || "");
      setSortOrder(String(game?.sort_order ?? 0)); setIsActive(game?.is_active !== false);
    }
    setOpen(next);
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant={game ? "outline" : "default"}
          className={game ? "h-7 border-white/15 bg-white/5 px-2 text-[10px] uppercase tracking-[0.1em]" : "h-9 font-heading text-[10px] font-bold uppercase tracking-[0.14em]"}
        >
          {game ? "Edit" : <><Plus className="mr-1.5 h-3.5 w-3.5" /> {triggerLabel}</>}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto border-white/10 bg-[hsl(220_46%_7%)]">
        <DialogHeader>
          <DialogTitle className="font-heading text-sm uppercase tracking-[0.08em]">
            {game ? "Edit game" : "Add game"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Game name</Label>
            <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} required placeholder="Free Fire MAX" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Photo / banner</Label>
            {bannerUrl ? (
              <Image src={bannerUrl} alt={name || "Game"} className="h-28 w-full rounded-lg object-cover" />
            ) : (
              <div className="flex h-28 w-full items-center justify-center rounded-lg border border-dashed border-white/15 bg-white/[0.02] font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                No photo yet
              </div>
            )}
            <div className="flex gap-2">
              <label className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/5 text-[10px] uppercase tracking-[0.1em] text-foreground">
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                Upload photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => uploadBanner(event.target.files?.[0])}
                />
              </label>
              {bannerUrl && (
                <Button type="button" variant="outline" size="sm" className="h-9 border-white/15 bg-white/5 text-[10px] uppercase" onClick={() => setBannerUrl("")}>
                  Remove
                </Button>
              )}
            </div>
            <Input
              value={bannerUrl}
              onChange={(event) => setBannerUrl(event.target.value)}
              placeholder="or paste an image URL"
              className="h-9 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Slug</Label>
              <Input value={slug} disabled={Boolean(game)} onChange={(event) => setSlug(event.target.value)} placeholder="free-fire-max" className="h-9 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Short name</Label>
              <Input value={shortName} onChange={(event) => setShortName(event.target.value)} maxLength={12} placeholder="FF MAX" className="h-9 text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Format</Label>
              <Select value={format} onValueChange={setFormat}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="battle_royale">Battle Royale</SelectItem>
                  <SelectItem value="tactical_fps">Tactical FPS</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Order</Label>
              <Input value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} type="number" min="0" max="999" className="h-9 text-xs" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Tagline</Label>
            <Input value={tagline} onChange={(event) => setTagline(event.target.value)} maxLength={120} placeholder="Squad up, drop in." className="h-9 text-xs" />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-white/10 px-3 py-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Visible on front page</span>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>

          <Button type="submit" disabled={busy || uploading || !bannerUrl.trim()} className="h-10 w-full font-heading text-[10px] font-bold uppercase tracking-[0.14em]">
            {busy && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
            {game ? "Save changes" : "Add game"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}