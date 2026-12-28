import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, FileSpreadsheet, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import { Button } from "@/components/ui/button";
import { getSheetStatus, syncPaymentsToSheet } from "@/lib/fn-admin-sheets";

export default function TournamentSheetSync({ tournament }) {
  const status = useServerFn(getSheetStatus);
  const sync = useServerFn(syncPaymentsToSheet);
  const [state, setState] = useState({
    loading: true,
    configured: true,
    connected: false,
    connector_id: "",
    sheet_url: tournament?.sheet_url || "",
  });
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      const result = await status({ data: { tournamentId: tournament.id } });
      setState({ loading: false, ...result });
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }

  useEffect(() => {
    refresh();
  }, [tournament.id]);

  async function connect() {
    try {
      const url = await base44.connectors.connectAppUser(state.connector_id);
      const popup = window.open(url, "_blank");
      const timer = setInterval(() => {
        if (!popup || popup.closed) {
          clearInterval(timer);
          refresh();
        }
      }, 500);
    } catch (error) {
      toast.error("Could not open Google sign-in. Try again.");
    }
  }

  async function run() {
    setBusy(true);
    try {
      const result = await sync({ data: { tournamentId: tournament.id } });
      setState((prev) => ({ ...prev, sheet_url: result.sheet_url }));
      toast.success(`${result.rows} payments written to your Google Sheet.`);
    } catch (error) {
      toast.error(error?.message || "Could not sync to Google Sheets.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel className="space-y-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-foreground">
            <FileSpreadsheet className="h-3.5 w-3.5 text-primary" /> Google Sheet
          </p>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            One sheet per tournament · team, transaction ID, amount
          </p>
        </div>
        {state.sheet_url && (
          <a
            href={state.sheet_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-primary"
          >
            <ExternalLink className="h-3 w-3" /> Open sheet
          </a>
        )}
      </div>

      {state.loading ? (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" /> Checking your Google account
        </p>
      ) : !state.configured ? (
        <p className="text-xs text-muted-foreground">
          Google Sheets OAuth app is not added yet. Add its credentials in the setup card to switch this on.
        </p>
      ) : !state.connected ? (
        <Button
          type="button"
          size="sm"
          onClick={connect}
          className="h-8 font-heading text-[10px] font-bold uppercase tracking-[0.12em]"
        >
          Connect Google account
        </Button>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={run}
            disabled={busy}
            className="h-8 font-heading text-[10px] font-bold uppercase tracking-[0.12em]"
          >
            {busy ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="mr-1 h-3.5 w-3.5" />}
            {state.sheet_url ? "Update sheet" : "Create sheet"}
          </Button>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            Writes every payment of this tournament
          </span>
        </div>
      )}
    </Panel>
  );
}