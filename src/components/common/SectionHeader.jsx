import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export default function SectionHeader({ title, subtitle, actionTo, actionLabel }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-heading text-lg font-bold uppercase tracking-[0.14em] text-foreground sm:text-xl">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actionTo && (
        <Link
          to={actionTo}
          className="group inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary transition-colors hover:text-accent"
        >
          {actionLabel || "View all"}
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}