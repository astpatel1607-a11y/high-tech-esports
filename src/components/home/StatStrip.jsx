import Panel from "@/components/common/Panel";

export default function StatStrip({ items }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(({ label, value, hint, icon: Icon }) => (
        <Panel key={label} className="p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {label}
            </p>
            {Icon && <Icon className="h-4 w-4 text-primary/70" />}
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-foreground">{value}</p>
          {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
        </Panel>
      ))}
    </div>
  );
}