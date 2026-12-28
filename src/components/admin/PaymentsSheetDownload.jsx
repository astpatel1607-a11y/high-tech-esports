import { useState } from "react";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import { Button } from "@/components/ui/button";

const HEADERS = ["Team", "Player / captain", "Transaction ID (UTR)", "Amount (INR)", "Status", "Submitted on"];

const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const submittedOn = (value) =>
  value ? new Date(value).toISOString().slice(0, 16).replace("T", " ") : "";

export default function PaymentsSheetDownload({ tournament }) {
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      const page = await base44.entities.Payment.filter(
        { tournament_id: tournament.id },
        { sort: "created_date", limit: 1000 },
      );
      const payments = page.items || [];
      if (!payments.length) {
        toast.error("No payments for this tournament yet.");
        return;
      }

      const rows = payments.map((row) =>
        [
          row.team_name || "",
          row.user_name || "",
          row.utr || "",
          Number(row.amount || 0),
          String(row.status || "").toUpperCase(),
          submittedOn(row.created_date),
        ]
          .map(cell)
          .join(","),
      );

      const csv = [HEADERS.map(cell).join(","), ...rows].join("\n");
      const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `hte-${(tournament.name || "tournament").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-payments.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(`${payments.length} payments exported.`);
    } catch (error) {
      toast.error("Could not export these payments.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel className="space-y-3 p-4">
      <div>
        <p className="flex items-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-foreground">
          <FileSpreadsheet className="h-3.5 w-3.5 text-primary" /> Payments sheet
        </p>
        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
          One file per tournament · team, transaction ID, amount
        </p>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={download}
        disabled={busy}
        className="h-8 font-heading text-[10px] font-bold uppercase tracking-[0.12em]"
      >
        {busy ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Download className="mr-1 h-3.5 w-3.5" />}
        Download sheet (CSV)
      </Button>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        File ko Google Drive me daal ke Google Sheets me khol lo — poori table seedha ban jayegi.
      </p>
    </Panel>
  );
}