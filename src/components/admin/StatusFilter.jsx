import { cn } from "@/lib/utils";

export default function StatusFilter({ options, value, onChange }) {
  return <div className="flex flex-wrap gap-2">{options.map((option) => (
    <button key={option} type="button" onClick={() => onChange(option)} aria-pressed={option === value} className={cn("rounded-full border px-3 py-2 text-xs capitalize", option === value ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground")}>
      {option}
    </button>
  ))}</div>;
}