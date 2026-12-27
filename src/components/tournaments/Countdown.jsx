import { useEffect, useState } from "react";

function parts(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    hours: String(Math.floor(total / 3600)).padStart(2, "0"),
    minutes: String(Math.floor((total % 3600) / 60)).padStart(2, "0"),
    seconds: String(total % 60).padStart(2, "0"),
    done: total <= 0,
  };
}

export default function Countdown({ target, label = "Starts in" }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!target) {
    return <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Schedule TBA</p>;
  }

  const time = now === null ? { hours: "--", minutes: "--", seconds: "--", done: false } : parts(new Date(target).getTime() - now);

  return (
    <div>
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">{time.done ? "Started" : label}</p>
      <div className="mt-1.5 flex items-center gap-1.5">
        {[time.hours, time.minutes, time.seconds].map((value, index) => (
          <span key={index} className="flex items-center gap-1.5">
            <span className="min-w-[38px] rounded-lg border border-primary/25 bg-primary/10 px-1.5 py-1 text-center font-heading text-sm font-bold tabular-nums text-primary">
              {value}
            </span>
            {index < 2 && <span className="text-primary/50">:</span>}
          </span>
        ))}
      </div>
    </div>
  );
}