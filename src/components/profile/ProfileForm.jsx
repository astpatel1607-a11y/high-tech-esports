import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function ProfileForm({ profile, user, games, onSaved }) {
  const fileRef = useRef(null);
  const [playerName, setPlayerName] = useState(profile?.player_name || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [country, setCountry] = useState(profile?.country || "");
  const [mainGame, setMainGame] = useState(profile?.main_game || games[0]?.slug || "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || "");
  const [accounts, setAccounts] = useState(profile?.accounts || []);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function uploadAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setAvatarUrl(file_url);
      toast.success("Profile picture uploaded.");
    } catch {
      toast.error("Upload failed. Try a smaller image.");
    } finally {
      setUploading(false);
    }
  }

  function updateAccount(index, key, value) {
    setAccounts((prev) => prev.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  }

  async function save(event) {
    event.preventDefault();
    if (!playerName.trim()) {
      toast.error("Your player name is required.");
      return;
    }
    setSaving(true);
    const payload = {
      user_id: user.id,
      player_name: playerName.trim(),
      bio: bio.trim(),
      country: country.trim(),
      main_game: mainGame,
      avatar_url: avatarUrl,
      accounts: accounts.filter((row) => row.ign?.trim()),
    };
    try {
      if (profile?.id) await base44.entities.PlayerProfile.update(profile.id, payload);
      else await base44.entities.PlayerProfile.create(payload);
      toast.success("Profile saved.");
      onSaved?.();
    } catch (error) {
      toast.error(error?.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-primary/25 bg-primary/10">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Profile" className="h-full w-full object-cover" />
          ) : (
            <span className="font-heading text-lg font-bold text-primary">
              {(playerName || user?.full_name || "HT").slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={uploadAvatar} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="border-white/15 bg-white/5 text-[11px]"
          >
            {uploading ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Upload className="mr-2 h-3.5 w-3.5" />}
            {uploading ? "Uploading" : "Change picture"}
          </Button>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground/70">
            Stored publicly — anyone with the link can open them
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="player-name" className="text-[11px] uppercase tracking-wider text-muted-foreground">Player name</Label>
          <Input id="player-name" value={playerName} onChange={(event) => setPlayerName(event.target.value)} placeholder="SHADOW" maxLength={40} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="country" className="text-[11px] uppercase tracking-wider text-muted-foreground">Country</Label>
          <Input id="country" value={country} onChange={(event) => setCountry(event.target.value)} placeholder="India" maxLength={40} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Main game</Label>
          <Select value={mainGame} onValueChange={setMainGame}>
            <SelectTrigger className="h-9"><SelectValue placeholder="Pick a game" /></SelectTrigger>
            <SelectContent>
              {games.map((game) => (
                <SelectItem key={game.id || game.slug} value={game.slug}>{game.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="bio" className="text-[11px] uppercase tracking-wider text-muted-foreground">Bio</Label>
        <Textarea id="bio" value={bio} onChange={(event) => setBio(event.target.value)} placeholder="Aggressive fragger, IGL, tournament grinder." maxLength={240} rows={3} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Game accounts</p>
          <button
            type="button"
            onClick={() => setAccounts((prev) => [...prev, { game_slug: mainGame, ign: "", game_id: "" }])}
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-primary hover:text-accent"
          >
            <Plus className="h-3 w-3" /> Add account
          </button>
        </div>
        {accounts.length === 0 && (
          <p className="rounded-lg border border-dashed border-white/10 px-3 py-3 text-[11px] text-muted-foreground">
            Add your in-game name and ID so admins can match you to verified stats.
          </p>
        )}
        {accounts.map((account, index) => (
          <div key={index} className="grid grid-cols-[1.1fr_1fr_1fr_auto] gap-1.5">
            <Select value={account.game_slug} onValueChange={(value) => updateAccount(index, "game_slug", value)}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {games.map((game) => (
                  <SelectItem key={game.id || game.slug} value={game.slug}>{game.short_name || game.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input value={account.ign || ""} onChange={(event) => updateAccount(index, "ign", event.target.value)} placeholder="IGN" className="h-9 text-xs" maxLength={24} />
            <Input value={account.game_id || ""} onChange={(event) => updateAccount(index, "game_id", event.target.value)} placeholder="UID" className="h-9 text-xs" maxLength={24} />
            <button
              type="button"
              onClick={() => setAccounts((prev) => prev.filter((_, i) => i !== index))}
              aria-label="Remove account"
              className="rounded-lg border border-white/10 px-2 text-muted-foreground hover:border-red-500/40 hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <Button type="submit" disabled={saving} className="h-11 w-full font-heading text-[11px] font-bold uppercase tracking-[0.16em]">
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {saving ? "Saving..." : "Save profile"}
      </Button>
    </form>
  );
}