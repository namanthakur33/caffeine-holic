import React, { useEffect, useState } from "react";
import { isOpenNow, getNextOpening, formatNextOpening } from "@/lib/hours";

export default function OpenStatusBadge({ settings, hours, compact = false }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const now = new Date();
  const open = isOpenNow(hours, now) && settings?.delivery_available !== false;
  const nextOpening = !open ? getNextOpening(hours, now) : null;

  return (
    <div
      className={`inline-flex flex-col rounded-2xl border px-4 py-2.5 ${
        open ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${open ? "bg-emerald-500" : "bg-red-500"}`} />
        <span className={`font-display font-bold tracking-wide ${open ? "text-emerald-700" : "text-red-700"}`}>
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