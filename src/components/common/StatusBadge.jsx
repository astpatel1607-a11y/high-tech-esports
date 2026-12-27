import { cn } from "@/lib/utils";

const STYLES = {
  live: "border-red-500/40 bg-red-500/10 text-red-300",
  upcoming: "border-primary/40 bg-primary/10 text-primary",
  completed: "border-white/15 bg-white/5 text-muted-foreground",
  cancelled: "border-white/15 bg-white/5 text-muted-foreground",
  pending: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  approved: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  rejected: "border-red-500/40 bg-red-500/10 text-red-300",
  published: "border-primary/40 bg-primary/10 text-primary",
  draft: "border-white/15 bg-white/5 text-muted-foreground",
  scheduled: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  open: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  closed: "border-white/15 bg-white/5 text-muted-foreground",
  suspended: "border-red-500/40 bg-red-500/10 text-red-300",
};

export default function StatusBadge({ status, label, className }) {
  const key = String(status || "").toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]",
        STYLES[key] || "border-white/15 bg-white/5 text-muted-foreground",
        className,
      )}
    >
      {key === "live" && <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-red-400" />}
      {label || status}
    </span>
  );
}