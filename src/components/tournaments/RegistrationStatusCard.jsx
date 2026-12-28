import { useState } from "react";
import { CheckCircle2, Clock, Loader2, RotateCcw, ShieldCheck, XCircle } from "lucide-react";
import PaymentQr from "@/components/payments/PaymentQr";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/brand";

export default function RegistrationStatusCard({ registration, payment, onCancel, onPay, onRestart, busy }) {
  const [utr, setUtr] = useState("");
  const fee = Number(registration.entry_fee || 0);
  const paymentStatus = payment?.status || registration.payment_status;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={registration.status} />
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          Slot #{registration.slot_number || "–"}
        </span>
        {fee > 0 && <StatusBadge status={paymentStatus} label={`Payment: ${paymentStatus || "pending"}`} />}
      </div>

      <div className="grid gap-2 text-[11px] sm:grid-cols-2">
        <p className="text-muted-foreground">
          Team: <span className="font-semibold text-foreground">{registration.team_name}</span>
        </p>
        <p className="text-muted-foreground">
          Entry fee: <span className="font-semibold text-foreground">{fee > 0 ? formatINR(fee) : "Free"}</span>
        </p>
      </div>

      {registration.status === "pending" && (
        <p className="flex items-start gap-2 rounded-lg border border-amber-400/25 bg-amber-400/5 p-2.5 text-[11px] text-amber-200/90">
          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Waiting for admin approval. You will be notified the moment your roster is verified.
        </p>
      )}
      {registration.status === "approved" && (
        <p className="flex items-start gap-2 rounded-lg border border-emerald-400/25 bg-emerald-400/5 p-2.5 text-[11px] text-emerald-200/90">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Approved. Room credentials appear on the match page before start time.
        </p>
      )}
      {registration.status === "rejected" && (
        <p className="flex items-start gap-2 rounded-lg border border-red-500/25 bg-red-500/5 p-2.5 text-[11px] text-red-200/90">
          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Registration rejected by the admin team. You can start a fresh registration for this tournament.
        </p>
      )}
      {registration.status === "cancelled" && (
        <p className="flex items-start gap-2 rounded-lg border border-white/15 bg-white/5 p-2.5 text-[11px] text-muted-foreground">
          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Registration cancelled. You can start a fresh registration for this tournament.
        </p>
      )}

      {fee > 0 && registration.status !== "rejected" && registration.status !== "cancelled" && (
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          {paymentStatus === "approved" ? (
            <p className="flex items-center gap-2 text-[11px] text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> Payment verified.
            </p>
          ) : paymentStatus === "pending" && payment ? (
            <p className="flex items-center gap-2 text-[11px] text-amber-300">
              <Clock className="h-3.5 w-3.5" /> UTR {payment.utr} submitted, awaiting admin verification.
            </p>
          ) : (
            <div className="space-y-2">
              {paymentStatus === "rejected" && (
                <p className="text-[11px] text-red-300">Previous payment was rejected. Submit a valid UTR.</p>
              )}
              <PaymentQr amount={fee} />
              <div className="flex gap-2">
                <Input
                  value={utr}
                  onChange={(event) => setUtr(event.target.value)}
                  placeholder="UTR / transaction ID"
                  maxLength={40}
                  className="h-9 text-xs"
                />
                <Button
                  type="button"
                  disabled={busy || utr.trim().length < 4}
                  onClick={() => onPay(utr.trim())}
                  className="h-9 shrink-0 font-heading text-[10px] uppercase tracking-[0.14em]"
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Submit"}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {(registration.status === "pending" || registration.status === "approved") && (
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground underline-offset-4 hover:text-red-300 hover:underline"
        >
          Cancel registration
        </button>
      )}

      {(registration.status === "rejected" || registration.status === "cancelled") && onRestart && (
        <Button
          type="button"
          onClick={onRestart}
          disabled={busy}
          className="h-10 w-full font-heading text-[10px] font-bold uppercase tracking-[0.16em]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Register again
        </Button>
      )}
    </div>
  );
}