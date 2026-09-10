import React, { useEffect, useState } from "react";

export default function Countdown({ targetIso, onDone }) {
  const target = new Date(targetIso).getTime();
  const [remaining, setRemaining] = useState(target - Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      const diff = target - Date.now();
      setRemaining(diff);
      if (diff <= 0) {
        clearInterval(id);
        onDone && onDone();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [target, onDone]);

  if (remaining <= 0) return null;
  const d = Math.floor(remaining / 86400000);
  const h = Math.floor((remaining % 86400000) / 3600000);
  const m = Math.floor((remaining % 3600000) / 60000);
  const s = Math.floor((remaining % 60000) / 1000);
  const cell = (val, label) => (
    <div className="flex flex-col items-center">
      <div className="w-14 sm:w-16 h-14 sm:h-16 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center">
        <span className="text-2xl sm:text-3xl font-display font-bold text-accent tabular-nums">
          {String(val).padStart(2, "0")}
        </span>
      </div>
      <span className="mt-1 text-[10px] sm:text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
    </div>
  );
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {cell(d, "Days")}
      <span className="text-2xl text-accent/60 font-bold">:</span>
      {cell(h, "Hrs")}
      <span className="text-2xl text-accent/60 font-bold">:</span>
      {cell(m, "Min")}
      <span className="text-2xl text-accent/60 font-bold">:</span>
      {cell(s, "Sec")}
    </div>
  );
}