import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Banknote } from "lucide-react";
import { useState } from "react";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import EmptyState, { LoadingBlock } from "@/components/common/EmptyState";
import PaymentRow from "@/components/admin/PaymentRow";
import { formatINR } from "@/lib/brand";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin/payments")({
  component: AdminPayments,
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);
const FILTERS = ["pending", "approved", "rejected", "all"];

function AdminPayments() {
  const [status, setStatus] = useState("pending");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-payments"],
    queryFn: async () => {
      const payments = await base44.entities.Payment.list({ sort: "-created_date", limit: 300 });
      return asArray(payments);
    },
  });

  if (isLoading || !data) return <LoadingBlock label="Loading payments" />;

  const rows = data.filter((row) => status === "all" || row.status === status);
  const approved = data.filter((row) => row.status === "approved").reduce((sum, row) => sum + Number(row.amount || 0), 0);
  const pending = data.filter((row) => row.status === "pending").length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Panel className="p-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Verified revenue</p>
          <p className="mt-1 font-heading text-lg font-extrabold text-emerald-300">{formatINR(approved)}</p>
        </Panel>
        <Panel className="p-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Pending review</p>
          <p className="mt-1 font-heading text-lg font-extrabold text-amber-300">{pending}</p>
        </Panel>
        <Panel className="p-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Total submissions</p>
          <p className="mt-1 font-heading text-lg font-extrabold text-foreground">{data.length}</p>
        </Panel>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setStatus(key)}
            className={cn(
              "rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
              status === key ? "border-primary/40 bg-primary/10 text-primary" : "border-white/10 text-muted-foreground hover:text-foreground",
            )}
          >
            {key}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Banknote} title="No payments here" description="Entry fee submissions appear here for verification." />
      ) : (
        <Panel className="divide-y divide-white/5 p-2">
          {rows.map((row) => (
            <PaymentRow key={row.id} payment={row} />
          ))}
        </Panel>
      )}
    </div>
  );
}