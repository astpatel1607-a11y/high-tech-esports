import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PaymentQr from "@/components/payments/PaymentQr";
import { formatINR } from "@/lib/brand";
import { registerForTournament } from "@/lib/fn-players";

const emptyMember = () => ({ name: "", ign: "", game_id: "" });

export default function RegistrationDialog({ tournament, open, onOpenChange, onRegistered }) {
  const starters = tournament?.game_slug === "valorant" ? 4 : 3;
  const fee = Number(tournament?.entry_fee || 0);
  const register = useServerFn(registerForTournament);

  const [teamName, setTeamName] = useState("");
  const [teamTag, setTeamTag] = useState("");
  const [captainIgn, setCaptainIgn] = useState("");
  const [captainGameId, setCaptainGameId] = useState("");
  const [utr, setUtr] = useState("");
  const [members, setMembers] = useState([]);
  const [agree, setAgree] = useState(false);
  const [logoUrl, setLogoUrl] = useState("");
  const [logoBusy, setLogoBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTeamName("");
    setTeamTag("");
    setCaptainIgn("");
    setCaptainGameId("");
    setUtr("");
    setAgree(false);
    setLogoUrl("");
    setLogoBusy(false);
    setMembers(Array.from({ length: starters }, emptyMember));
  }, [open, starters]);

  const mutation = useMutation({
    mutationFn: (payload) => register({ data: payload }),
    onSuccess: (result) => {
      toast.success(`Slot #${result.slotNumber} reserved. Awaiting admin approval.`);
      onOpenChange(false);
      onRegistered?.(result);
    },
    onError: (error) => toast.error(error?.message || "Could not complete your registration."),
  });

  async function pickLogo(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setLogoBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setLogoUrl(file_url);
    } catch (error) {
      toast.error("Could not upload that picture. Try a smaller image.");
    } finally {
      setLogoBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const roster = members.filter((member) => member.name && member.ign && member.game_id);
    if (!teamName.trim() || !captainIgn.trim() || !captainGameId.trim()) {
      toast.error("Team name, captain IGN and captain game ID are required.");
      return;
    }
    if (roster.length < starters) {
      toast.error(`Add all ${starters} teammates with name, IGN and game ID.`);
      return;
    }
    if (!logoUrl) {
      toast.error("Upload your team picture to register.");
      return;
    }
    if (fee > 0 && utr.trim().length < 4) {
      toast.error("Enter the UTR / transaction ID for your entry fee.");
      return;
    }
    if (!agree) {
      toast.error("Please accept the tournament rules.");
      return;
    }
    mutation.mutate({
      tournamentId: tournament.id,
      teamName: teamName.trim(),
      teamTag: teamTag.trim(),
      captainIgn: captainIgn.trim(),
      captainGameId: captainGameId.trim(),
      logoUrl,
      members: roster.map((member) => ({
        name: member.name.trim(),
        ign: member.ign.trim(),
        game_id: member.game_id.trim(),
      })),
      utr: utr.trim(),
    });
  }

  function updateMember(index, key, value) {
    setMembers((prev) => prev.map((member, i) => (i === index ? { ...member, [key]: value } : member)));
  }

  if (!tournament) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto border-white/10 bg-[hsl(220_46%_7%)] text-foreground sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-sm font-bold uppercase tracking-[0.12em]">
            Book your slot
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {tournament.name} · {tournament.game_name} · Entry {fee > 0 ? formatINR(fee) : "Free"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="team-name" className="text-[11px] uppercase tracking-wider text-muted-foreground">Team name</Label>
              <Input id="team-name" value={teamName} onChange={(event) => setTeamName(event.target.value)} placeholder="Nova Syndicate" maxLength={40} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="team-tag" className="text-[11px] uppercase tracking-wider text-muted-foreground">Tag</Label>
              <Input id="team-tag" value={teamTag} onChange={(event) => setTeamTag(event.target.value)} placeholder="NOVA" maxLength={6} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Team picture (required)</Label>
            <div className="flex items-center gap-3">
              <label className="relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-primary/40 bg-primary/5 text-primary">
                <input type="file" accept="image/*" onChange={pickLogo} className="absolute inset-0 cursor-pointer opacity-0" />
                {logoUrl ? (
                  <Image src={logoUrl} alt="Team picture" className="h-full w-full" />
                ) : logoBusy ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <ImagePlus className="h-5 w-5" />
                )}
              </label>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Upload your team logo or team photo. It appears on your slot and team profile.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">Captain (you)</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="captain-ign" className="text-[11px] uppercase tracking-wider text-muted-foreground">In-game name</Label>
                <Input id="captain-ign" value={captainIgn} onChange={(event) => setCaptainIgn(event.target.value)} placeholder="SHADOW" maxLength={24} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="captain-id" className="text-[11px] uppercase tracking-wider text-muted-foreground">Game ID / UID</Label>
                <Input id="captain-id" value={captainGameId} onChange={(event) => setCaptainGameId(event.target.value)} placeholder="5182736451" maxLength={24} />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Teammates ({members.length}/{starters})
              </p>
              {members.length < 6 && (
                <button
                  type="button"
                  onClick={() => setMembers((prev) => [...prev, emptyMember()])}
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-primary hover:text-accent"
                >
                  <Plus className="h-3 w-3" /> Add sub
                </button>
              )}
            </div>
            {members.map((member, index) => (
              <div key={index} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-1.5">
                <Input value={member.name} onChange={(event) => updateMember(index, "name", event.target.value)} placeholder="Name" aria-label={`Teammate ${index + 1} name`} maxLength={40} />
                <Input value={member.ign} onChange={(event) => updateMember(index, "ign", event.target.value)} placeholder="IGN" aria-label={`Teammate ${index + 1} in-game name`} maxLength={24} />
                <Input value={member.game_id} onChange={(event) => updateMember(index, "game_id", event.target.value)} placeholder="UID" aria-label={`Teammate ${index + 1} game ID`} maxLength={24} />
                <button
                  type="button"
                  onClick={() => setMembers((prev) => prev.filter((_, i) => i !== index))}
                  aria-label={`Remove teammate ${index + 1}`}
                  className="rounded-lg border border-white/10 px-2 text-muted-foreground transition-colors hover:border-red-500/40 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {fee > 0 && (
            <div className="space-y-1.5 rounded-xl border border-amber-400/25 bg-amber-400/5 p-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-amber-300">
                Entry fee {formatINR(fee)} · payment verification
              </p>
              <PaymentQr amount={fee} className="mb-3" />
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {tournament.contact_note || "Your slot is confirmed once an admin verifies the payment."}
              </p>
              <Input value={utr} onChange={(event) => setUtr(event.target.value)} placeholder="UTR / transaction ID" maxLength={40} />
            </div>
          )}

          <label className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
            <Checkbox checked={agree} onCheckedChange={(value) => setAgree(Boolean(value))} className="mt-0.5" />
            <span>I accept the tournament rules and confirm every player on this roster is eligible.</span>
          </label>

          <Button type="submit" disabled={mutation.isPending} className="h-11 w-full font-heading text-[11px] font-bold uppercase tracking-[0.16em]">
            {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {mutation.isPending ? "Reserving slot..." : "Submit registration"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}