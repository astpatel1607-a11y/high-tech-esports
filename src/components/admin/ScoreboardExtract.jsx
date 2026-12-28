import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Loader2, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { extractScoreboardStats } from "@/lib/fn-admin-stats";

export default function ScoreboardExtract({ teamName, onExtracted }) {
  const extract = useServerFn(extractScoreboardStats);
  const inputRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [fileUri, setFileUri] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setFileUri(file_uri);
      setPreview(URL.createObjectURL(file));
    } catch (uploadError) {
      setError("Upload failed. Try a smaller picture.");
    } finally {
      setBusy(false);
    }
  }

  async function run() {
    if (!fileUri) return;
    setBusy(true);
    setError("");
    try {
      const { players } = await extract({ data: { fileUri, teamName: teamName || "" } });
      if (!players.length) {
        setError("No players found in this picture. Try a clearer scoreboard.");
        return;
      }
      onExtracted(players);
      toast.success(`${players.length} players read from the picture.`);
    } catch (extractError) {
      setError(extractError?.message || "Could not read this picture.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <input ref={inputRef} type="file" accept="image/*" onChange={pick} className="hidden" />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="h-8 border-primary/30 bg-primary/10 font-heading text-[10px] font-bold uppercase tracking-[0.12em] text-primary"
        >
          {busy && !fileUri ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="mr-1 h-3.5 w-3.5" />}
          Upload picture
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={!fileUri || busy}
          onClick={run}
          className="h-8 font-heading text-[10px] font-bold uppercase tracking-[0.12em]"
        >
          {busy && fileUri ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <ScanLine className="mr-1 h-3.5 w-3.5" />}
          Read stats
        </Button>
      </div>
      {preview && (
        <Image src={preview} alt="Scoreboard" className="h-28 w-full rounded-lg border border-white/10" fittingType="fit" />
      )}
      <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
        Picture is read by AI · stored privately
      </p>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}