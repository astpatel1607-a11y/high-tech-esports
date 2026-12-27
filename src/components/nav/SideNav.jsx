import { Link, useRouterState } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import Brand from "@/components/Brand";
import { ADMIN_NAV, MAIN_NAV, isActivePath } from "@/components/nav/navItems";
import { useAuth } from "@/lib/AuthContext";
import { initials } from "@/lib/brand";
import { cn } from "@/lib/utils";

export default function SideNav() {
  const { user, logout } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isAdmin = user?.role === "admin";
  const links = isAdmin ? [...MAIN_NAV, ADMIN_NAV] : MAIN_NAV;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-[hsl(222_58%_5%_/_0.92)] backdrop-blur-xl lg:flex">
      <div className="px-5 py-6">
        <Link to="/" aria-label="High Tech Esports home">
          <Brand size="md" />
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {links.map(({ label, to, icon: Icon }) => {
          const active = isActivePath(pathname, to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "border border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_-12px_hsl(192_100%_50%_/_0.9)]"
                  : "border border-transparent text-muted-foreground hover:border-white/10 hover:bg-white/5 hover:text-foreground",
              )}
            >
              <Icon className={cn("h-[18px] w-[18px]", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
              <span className="font-heading text-[11px] uppercase tracking-[0.16em]">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 font-heading text-xs font-bold text-primary">
            {initials(user?.full_name || user?.email)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.full_name || "Player"}</p>
            <p className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {isAdmin ? "Administrator" : "Player"}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}