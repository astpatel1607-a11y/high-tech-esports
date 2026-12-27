import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Banknote } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { formatINR } from "@/lib/brand";
import useEntityPage from "@/hooks/useEntityPage";
import Panel from "@/components/common/Panel";
import EmptyState from "@/components/common/EmptyState";
import QueryFeedback from "@/components/common/QueryFeedback";
import LoadMore from "@/components/common/LoadMore";
import PaymentRow from "@/components/admin/PaymentRow";
import StatusFilter from "@/components/admin/StatusFilter";

export const Route = createFileRoute("/_authed/admin/payments")({
  component: AdminPayments,
  head: () => ({ meta: [{ title: "Verify payments · High Tech Esports" }] }),
});

function AdminPayments() {
  const [status, setStatus] = useState("pending");
  const query = useEntityPage("Payment", status === "all" ? {} : { status });
  const totals = useQuery({ queryKey: ["admin-payment-totals"], queryFn: () => base44.entities.Payment.aggregate({ groupBy: "status", sum: ["amount"] }) });
  if (query.isPending || query.isError) return <QueryFeedback query={query} label="Loading payments" />;
  if (totals.isPending || totals.isError) return <QueryFeedback query={totals} label="Loading payment totals" />;
  const groups = totals.data.rows;
  const metrics = [["Verified revenue", formatINR(groups.find((row) => row.status === "approved")?.sum_amount || 0)], ["Pending review", groups.find((row) => row.status === "pending")?.count || 0], ["Total submissions", groups.reduce((sum, row) => sum + row.count, 0)]];
  return <div className="space-y-4">
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{metrics.map(([label, value]) => <Panel key={label} className="p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-heading text-lg text-primary">{value}</p></Panel>)}</div>
    <StatusFilter options={["pending", "approved", "rejected", "all"]} value={status} onChange={setStatus} />
    {!query.items.length ? <EmptyState icon={Banknote} title="No payments here" description="Entry fee submissions appear here for verification." /> : <Panel className="divide-y divide-border p-2">{query.items.map((row) => <PaymentRow key={row.id} payment={row} />)}</Panel>}
    <LoadMore query={query} />
  </div>;
}