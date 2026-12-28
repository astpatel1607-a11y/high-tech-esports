import { Image } from "@/components/ui/image";
import { formatINR, PAYMENT_QR_URL } from "@/lib/brand";
import { cn } from "@/lib/utils";

export default function PaymentQr({ amount, className }) {
  return (
    <div className={cn("flex flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:text-left", className)}>
      <Image
        src={PAYMENT_QR_URL}
        alt={`Scan this QR to pay ${formatINR(amount)} entry fee`}
        fittingType="fit"
        className="h-40 w-40 shrink-0 rounded-xl ring-1 ring-amber-400/40"
      />
      <div className="min-w-0 text-[11px] leading-relaxed text-muted-foreground">
        <p className="font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
          Scan &amp; pay {formatINR(amount)}
        </p>
        <p className="mt-1">Scan this QR with any UPI app, pay the entry fee, then submit the transaction ID (UTR) below.</p>
      </div>
    </div>
  );
}