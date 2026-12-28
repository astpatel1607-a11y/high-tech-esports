import { Award, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const digits = (value) => value.replace(/[^0-9]/g, "");

export default function PlayerStatEditor({ rows, onChange }) {
  const setCell = (index, key, value) =>
    onChange(rows.map((row, position) => (position === index ? { ...row, [key]: value } : row)));

  const setMvp = (index) =>
    onChange(rows.map((row, position) => ({ ...row, is_mvp: position === index })));

  const addRow = () =>
    onChange([...rows, { player_name: "", kills: "", damage: "", assists: "", is_mvp: false }]);

  const removeRow = (index) => onChange(rows.filter((_, position) => position !== index));

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[1.5fr_repeat(3,0.8fr)_auto] items-center gap-1.5 px-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
        <span>Player</span>
        <span>Kills</span>
        <span>Damage</span>
        <span>Assists</span>
        <span className="w-14 text-right">MVP</span>
      </div>

      {rows.length === 0 && (
        <p className="rounded-lg border border-dashed border-white/10 px-3 py-4 text-xs text-muted-foreground">
          Upload a scoreboard picture or add players manually.
        </p>
      )}

      {rows.map((row, index) => (
        <div key={index} className="grid grid-cols-[1.5fr_repeat(3,0.8fr)_auto] items-center gap-1.5">
          <Input
            value={row.player_name}
            onChange={(event) => setCell(index, "player_name", event.target.value)}
            className="h-8 text-xs"
            placeholder="IGN"
            maxLength={24}
          />
          <Input
            value={row.kills}
            onChange={(event) => setCell(index, "kills", digits(event.target.value))}
            className="h-8 text-xs"
            inputMode="numeric"
            placeholder="0"
          />
          <Input
            value={row.damage}
            onChange={(event) => setCell(index, "damage", digits(event.target.value))}
            className="h-8 text-xs"
            inputMode="numeric"
            placeholder="0"
          />
          <Input
            value={row.assists}
            onChange={(event) => setCell(index, "assists", digits(event.target.value))}
            className="h-8 text-xs"
            inputMode="numeric"
            placeholder="0"
          />
          <div className="flex w-14 items-center justify-end gap-0.5">
            <button
              type="button"
              onClick={() => setMvp(index)}
              aria-label="Mark as MVP"
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-md border transition-colors",
                row.is_mvp
                  ? "border-amber-400/60 bg-amber-400/20 text-amber-300"
                  : "border-white/10 bg-white/[0.03] text-muted-foreground hover:text-foreground",
              )}
            >
              <Award className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => removeRow(index)}
              aria-label="Remove player"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}

      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={addRow}
        className="h-7 border-white/10 font-heading text-[10px] font-bold uppercase tracking-[0.12em]"
      >
        <Plus className="mr-1 h-3 w-3" /> Add player
      </Button>
    </div>
  );
}