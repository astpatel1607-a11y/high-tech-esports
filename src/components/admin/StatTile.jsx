import Panel from "@/components/common/Panel";

export default function StatTile({ label, value, hint, icon: Icon, accent }) {
  return (
    <Panel className="p-3">
      <div className="flex items-start justify-between">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
        {Icon && <Icon className={`h-3.5 w-3.5 ${accent || "text-primary/70"}`} />}
      </div>
      <p className="mt-1.5 font-heading text-xl font-extrabold text-foreground">{value}</p>
      {hint && <p className="mt-0.5 text-[10px] text-muted-foreground">{hint}</p>}
    </Panel>
  );
}