import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { ShieldOff } from "lucide-react";
import AdminTabs from "@/components/admin/AdminTabs";
import Panel from "@/components/common/Panel";
import { LoadingBlock } from "@/components/common/EmptyState";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
  head: () => ({ meta: [{ title: "Admin panel · High Tech Esports" }] }),
});

function AdminLayout() {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) return <LoadingBlock label="Checking access" />;

  if (user?.role !== "admin") {
    return (
      <Panel className="mx-auto mt-10 max-w-md p-8 text-center">
        <ShieldOff className="mx-auto h-8 w-8 text-red-400" />
        <h1 className="mt-3 font-heading text-lg font-bold uppercase tracking-[0.08em]">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This area is restricted to the High Tech Esports admin team. Ask an admin to grant you access.
        </p>
        <Link
          to="/"
          className="mt-5 inline-block rounded-lg border border-primary/40 bg-primary/10 px-4 py-2 font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-primary"
        >
          Back to games
        </Link>
      </Panel>
    );
  }

  return (
    <div className="animate-rise space-y-5">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">Control room</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold uppercase tracking-[0.06em] text-glow">Admin panel</h1>
      </div>
      <AdminTabs />
      <Outlet />
    </div>
  );
}