import React from "react";
import { Check } from "lucide-react";

const FLOW = ["New", "Accepted", "Preparing", "Ready", "Delivered"];

export default function OrderTimeline({ order }) {
  const cancelled = order.order_status === "Cancelled";
  const currentIdx = order.order_status === "Completed" ? FLOW.length : FLOW.indexOf(order.order_status);

  return (
    <div>
      <div className="space-y-3">
        {FLOW.map((step, i) => {
          const done = !cancelled && i < currentIdx;
          const active = !cancelled && i === currentIdx;
          return (
            <div key={step} className="flex items-center gap-3">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                  done
                    ? "border-emerald-500 bg-emerald-500"
                    : active
                    ? "border-accent bg-accent"
                    : "border-border bg-transparent"
                }`}
              >
                {done ? (
                  <Check className="w-4 h-4 text-white" />
                ) : active ? (
                  <span className="h-2.5 w-2.5 rounded-full bg-background" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-muted-foreground/40" />
                )}
              </div>
              <span
                className={`text-sm ${
                  active ? "font-bold text-accent" : done ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
      {cancelled && (
        <p className="mt-3 text-sm font-semibold text-destructive">This order was cancelled.</p>
      )}
      <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-card/50 px-4 py-2.5">
        <span className="text-sm text-muted-foreground">Payment status</span>
        <span
          className={`text-sm font-bold ${
            order.payment_status === "Paid" ? "text-emerald-400" : "text-amber-400"
          }`}
        >
          {order.payment_status}
        </span>
      </div>
    </div>
  );
}