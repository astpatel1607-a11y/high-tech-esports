import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Activity, Banknote, ClipboardList, Swords, Trophy, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import SectionHeader from "@/components/common/SectionHeader";
import StatTile from "@/components/admin/StatTile";
import QueryFeedback from "@/components/common/QueryFeedback";
import { getAdminOverview } from "@/lib/fn-admin";
import { formatINR, formatSlotDate } from "@/lib/brand";

export const Route = createFileRoute("/_authed/admin/")({
  component: AdminOverview,
  head: () => ({ meta: [{ title: "Admin overview · High Tech Esports" }] }),
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);

function AdminOverview() {
  const overviewFn = useServerFn(getAdminOverview);

  const query = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const [overview, activity, pendingRegs, pendingPayments] = await Promise.all([
        overviewFn(),
        base44.entities.ActivityLog.list({ sort: "-created_date", limit: 12 }),
        base44.entities.Registration.filter({ status: "pending" }, { sort: "created_date", limit: 5 }),
        base44.entities.Payment.filter({ status: "pending" }, { sort: "created_date", limit: 5 }),
      ]);
      return {
        overview,
        activity: asArray(activity),
        pendingRegs: asArray(pendingRegs),
        pendingPayments: asArray(pendingPayments),
      };
    },
  });

  if (query.isPending || query.isError) return <QueryFeedback query={query} label="Loading control room" />;
  const { overview, activity, pendingRegs, pendingPayments } = query.data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatTile label="Players" value={overview.users} hint="Registered accounts" icon={Users} />
        <StatTile label="Teams" value={overview.teams} hint="All rosters" icon={Users} />
        <StatTile label="Tournaments" value={overview.tournaments} hint="All events" icon={Trophy} />
        <StatTile label="Live matches" value={overview.liveMatches} hint={`${overview.completedMatches} completed`} icon={Swords} />
        <StatTile label="Bookings" value={overview.bookings} hint="Total registrations" icon={ClipboardList} />
        <StatTile label="Pending teams" value={overview.pendingRegistrations} hint="Awaiting review" icon={ClipboardList} accent="text-amber-300" />
        <StatTile label="Pending payments" value={overview.pendingPayments} hint="Awaiting verification" icon={Banknote} accent="text-amber-300" />
        <StatTile label="Revenue verified" value={formatINR(overview.revenue)} hint="Approved entry fees" icon={Banknote} accent="text-emerald-300" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <SectionHeader title="Teams awaiting approval" subtitle="Approve or reject registrations" actionTo="/admin/registrations" actionLabel="Review all" />
          <Panel className="divide-y divide-white/5 p-2">
            {pendingRegs.length === 0 && <p className="px-3 py-5 text-sm text-muted-foreground">Nothing waiting. All caught up.</p>}
            {pendingRegs.map((row) => (
              <Link
                key={row.id}
                to="/admin/registrations"
                className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 hover:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="truncate font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
                    {row.team_name} <span className="text-muted-foreground">· {row.team_tag}</span>
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">{row.tournament_name}</p>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-amber-300">Slot #{row.slot_number || "–"}</span>
              </Link>
            ))}
          </Panel>
        </section>

        <section>
          <SectionHeader title="Payments to verify" subtitle="Match the UTR, then approve" actionTo="/admin/payments" actionLabel="Review all" />
          <Panel className="divide-y divide-white/5 p-2">
            {pendingPayments.length === 0 && <p className="px-3 py-5 text-sm text-muted-foreground">No pending payments.</p>}
            {pendingPayments.map((row) => (
              <Link
                key={row.id}
                to="/admin/payments"
                className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 hover:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="truncate font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">{row.team_name}</p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    UTR {row.utr} · {row.tournament_name}
                  </p>
                </div>
                <span className="font-heading text-sm font-bold text-primary">{formatINR(row.amount)}</span>
              </Link>
            ))}
          </Panel>
        </section>
      </div>

      <section>
        <SectionHeader title="Recent admin activity" subtitle="Every action is logged" />
        <Panel className="divide-y divide-white/5 p-2">
          {activity.length === 0 && <p className="px-3 py-5 text-sm text-muted-foreground">No activity recorded yet.</p>}
          {activity.map((row) => (
            <div key={row.id} className="flex items-center justify-between gap-3 px-2.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <Activity className="h-3.5 w-3.5 shrink-0 text-primary/60" />
                <div className="min-w-0">
                  <p className="truncate font-heading text-[10px] font-bold uppercase tracking-[0.06em] text-foreground">
                    {String(row.action || "").replace(/_/g, " ")}
                  </p>
                  <p className="truncate font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                    {row.admin_name} · {row.details || row.target_type}
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground/70">
                {formatSlotDate(row.created_date)}
              </span>
            </div>
          ))}
        </Panel>
      </section>
    </div>
  );
}