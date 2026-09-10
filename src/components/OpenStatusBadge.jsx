import React, { useEffect, useState } from "react";
import { isOpenNow, isBeforeGrandOpening, getNextOpening, formatNextOpening } from "@/lib/hours";

export default function OpenStatusBadge({ settings, hours, compact = false }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const now = new Date();
  const beforeOpening = isBeforeGrandOpening(settings, now);
  const open = !beforeOpening && isOpenNow(hours, now);
  const nextOpening = !open ? getNextOpening(hours, now) : null;

  if (beforeOpening) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-accent/15 border border-accent/40 px-3 py-1.5 text-sm font-medium text-accent">
        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        Opening Soon
      </div>
    );
  }

  return (
    <div
      className={`inline-flex flex-col rounded-2xl border px-4 py-2.5 ${
        open ? "bg-emerald-500/10 border-emerald-500/40" : "bg-destructive/10 border-destructive/40"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${open ? "bg-emerald-400" : "bg-red-400"}`} />
        <span className={`font-display font-bold tracking-wide ${open ? "text-emerald-300" : "text-red-300"}`}>
          {open ? "OPEN • ORDER NOW" : "CLOSED"}
        </span>
      </div>
      {!open && nextOpening && (
        <span className="mt-1 text-xs text-muted-foreground">Opens {formatNextOpening(nextOpening)}</span>
      )}
      {!open && !nextOpening && !compact && (
        <span className="mt-1 text-xs text-muted-foreground">Check back soon</span>
      )}
    </div>
  );
}