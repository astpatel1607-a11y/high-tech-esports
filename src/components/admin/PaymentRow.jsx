import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/components/common/StatusBadge";
import { formatINR, formatSlotDate } from "@/lib/brand";
import { reviewPayment } from "@/lib/fn-admin";

export default function PaymentRow({ payment }) {
  const queryClient = useQueryClient();
  const review = useServerFn(reviewPayment);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");

  async function run(action) {
    setBusy(action);
    try {
      await review({ data: { paymentId: payment.id, action, note } });
      toast.success(action === "approve" ? "Payment approved." : "Payment rejected.");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not update this payment.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 px-3 py-3">
      <div className="min-w-0">
        <p className="font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
          {payment.team_name} <span className="text-primary">· {formatINR(payment.amount)}</span>
        </p>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          {payment.tournament_name} · UTR {payment.utr}
        </p>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
          {payment.user_name} · {formatSlotDate(payment.created_date)}
          {payment.note ? ` · Player note: ${payment.note}` : ""}
          {payment.review_note ? ` · ${payment.review_note}` : ""}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusBadge status={payment.status} />
        {payment.status !== "approved" && (
          <>
            <Input aria-label="Payment review note" placeholder="Review note (optional)" value={note} onChange={(event) => setNote(event.target.value)} maxLength={200} className="w-48 text-xs" />
            <Button
              size="sm"
              disabled={Boolean(busy)}
              onClick={() => run("approve")}
              className="h-8 bg-emerald-500/15 font-heading text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-300 hover:bg-emerald-500/25"
            >
              {busy === "approve" ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Check className="mr-1 h-3 w-3" />} Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={Boolean(busy)}
              onClick={() => run("reject")}
              className="h-8 border-red-500/30 bg-red-500/10 font-heading text-[10px] font-bold uppercase tracking-[0.12em] text-red-300 hover:bg-red-500/20"
            >
              {busy === "reject" ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <X className="mr-1 h-3 w-3" />} Reject
            </Button>
          </>
        )}
      </div>
    </div>
  );
}