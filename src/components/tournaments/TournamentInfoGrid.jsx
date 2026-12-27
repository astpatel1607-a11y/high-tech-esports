import { CalendarClock, Coins, Layers, Map, Trophy, Users } from "lucide-react";
import { formatINR, formatSlotDate } from "@/lib/brand";

export default function TournamentInfoGrid({ tournament }) {
  const items = [
    { label: "Prize pool", value: formatINR(tournament.prize_pool), icon: Trophy },
    { label: "Entry fee", value: Number(tournament.entry_fee) > 0 ? formatINR(tournament.entry_fee) : "Free", icon: Coins },
    { label: "Starts", value: formatSlotDate(tournament.start_time), icon: CalendarClock },
    {
      label: "Slots",
      value: `${Number(tournament.slots_booked || 0)} / ${Number(tournament.total_slots || 0)} booked`,
      icon: Users,
    },
    { label: "Format", value: tournament.match_format || "TBA", icon: Layers },
    { label: "Maps / modes", value: tournament.map_pool || "TBA", icon: Map },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {items.map(({ label, value, icon: Icon }) => (
        <div key={label} className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
          <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            <Icon className="h-3 w-3 text-primary/70" />
            {label}
          </p>
          <p className="mt-1.5 font-heading text-[12px] font-bold leading-snug text-foreground">{value}</p>
        </div>
      ))}
    </div>
  );
}