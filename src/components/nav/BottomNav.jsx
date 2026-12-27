import { Link, useRouterState } from "@tanstack/react-router";
import { ADMIN_NAV, BOTTOM_NAV, isActivePath } from "@/components/nav/navItems";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export default function BottomNav() {
  const { user } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const links = user?.role === "admin" ? [...BOTTOM_NAV, ADMIN_NAV] : BOTTOM_NAV;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[hsl(222_58%_5%_/_0.96)] backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-lg items-stretch justify-between px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1.5">
        {links.map(({ label, to, icon: Icon }) => {
          const active = isActivePath(pathname, to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-1 rounded-lg px-1 py-1.5 transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              {active && <span className="absolute -top-1.5 h-0.5 w-8 rounded-full bg-primary shadow-[0_0_12px_2px_hsl(192_100%_50%_/_0.7)]" />}
              <Icon className="h-[19px] w-[19px]" />
              <span className="font-heading text-[9px] font-semibold uppercase tracking-[0.08em]">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}