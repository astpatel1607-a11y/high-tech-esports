import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteScoringProfile } from "@/lib/fn-admin-scoring";

export default function DeleteScoringProfile({ config }) {
  const remove = useServerFn(deleteScoringProfile);
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!window.confirm(`Delete ${config.name}?`)) return;
    setBusy(true);
    try { await remove({ data: { id: config.id } }); await client.invalidateQueries(); toast.success("Profile deleted."); }
    catch (error) { toast.error(error.message); }
    finally { setBusy(false); }
  }
  return <Button type="button" variant="outline" size="sm" disabled={busy} onClick={run}>Delete profile</Button>;
}