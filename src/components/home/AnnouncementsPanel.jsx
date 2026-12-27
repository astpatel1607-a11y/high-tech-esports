import { Link } from "@tanstack/react-router";
import { Megaphone } from "lucide-react";
import Panel from "@/components/common/Panel";
import SectionHeader from "@/components/common/SectionHeader";
import { formatSlotDate } from "@/lib/brand";

export default function AnnouncementsPanel({ items = [] }) {
  return (
    <section>
      <SectionHeader title="Latest announcements" subtitle="Room details, updates and match calls" actionTo="/notifications" actionLabel="Notifications" />
      <Panel className="divide-y divide-white/5 p-2">
        {items.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">No announcements published yet.</p>
        )}
        {items.map((item) => (
          <div key={item.id} className="flex gap-3 px-2.5 py-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10">
              <Megaphone className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{item.title}</p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{item.body}</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
                {formatSlotDate(item.created_date)}
              </p>
            </div>
          </div>
        ))}
      </Panel>
      <Link to="/notifications" className="mt-2 inline-block font-mono text-[10px] uppercase tracking-[0.18em] text-primary hover:text-accent">
        Open notifications
      </Link>
    </section>
  );
}