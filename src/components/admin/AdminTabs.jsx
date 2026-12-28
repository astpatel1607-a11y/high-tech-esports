import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Overview", to: "/admin" },
  { label: "Games", to: "/admin/games" },
  { label: "Tournaments", to: "/admin/tournaments" },
  { label: "Registrations", to: "/admin/registrations" },
  { label: "Payments", to: "/admin/payments" },
  { label: "Point table", to: "/admin/point-table" },
  { label: "Player stats", to: "/admin/player-stats" },
  { label: "Users", to: "/admin/users" },
  { label: "Announcements", to: "/admin/announcements" },
  { label: "Scoring", to: "/admin/scoring" },
];

export default function AdminTabs() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <nav aria-label="Admin sections" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {TABS.map((tab) => {
        const active = tab.to === "/admin" ? pathname.replace(/\/$/, "") === "/admin" : pathname.startsWith(tab.to);
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={cn(
              "shrink-0 rounded-lg border px-3 py-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.12em] transition-colors",
              active
                ? "border-primary/40 bg-primary/15 text-primary"
                : "border-white/10 bg-white/[0.03] text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}