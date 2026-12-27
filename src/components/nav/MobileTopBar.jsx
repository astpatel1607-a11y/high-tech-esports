import { Link } from "@tanstack/react-router";
import { Bell, LogOut } from "lucide-react";
import Brand from "@/components/Brand";
import { useAuth } from "@/lib/AuthContext";
import { initials } from "@/lib/brand";

export default function MobileTopBar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[hsl(222_62%_4%_/_0.92)] px-4 py-2.5 backdrop-blur-xl lg:hidden">
      <Link to="/" aria-label="High Tech Esports home">
        <Brand size="sm" />
      </Link>
      <div className="flex items-center gap-0.5">
        <Link
          to="/notifications"
          aria-label="Notifications"
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-white/5 hover:text-primary"
        >
          <Bell className="h-[18px] w-[18px]" />
        </Link>
        <Link
          to="/profile"
          aria-label="Your profile"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/30 bg-primary/10 font-heading text-[10px] font-bold text-primary"
        >
          {initials(user?.full_name || user?.email)}
        </Link>
        <button
          type="button"
          onClick={logout}
          aria-label="Sign out"
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut className="h-[17px] w-[17px]" />
        </button>
      </div>
    </header>
  );
}