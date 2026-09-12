import React, { useState } from "react";
import { useOrdersRealtime } from "@/lib/useBusinessData";
import { base44 } from "@/api/base44Client";
import { Loader2, Phone, MapPin, Clock } from "lucide-react";

const STATUSES = ["New", "Accepted", "Preparing", "Ready", "Delivered", "Completed", "Cancelled"];
const PAYMENTS = ["Pending", "Paid"];
const FILTERS = ["All", "New", "Accepted", "Preparing", "Ready", "Delivered", "Completed", "Cancelled"];

export default function AdminOrders() {
  const { data: orders, isLoading, refetch } = useOrdersRealtime(200);
  const [filter, setFilter] = useState("All");
  const [updating, setUpdating] = useState(null);

  const filtered = (orders || []).filter((o) => filter === "All" || o.order_status === filter);

  const update = async (order, field, value) => {
    setUpdating(order.id);
    try {
      await base44.functions.invoke("updateOrder", { order_id: order.id, [field]: value });
      refetch();
    } catch (e) {
      alert(e?.response?.data?.error || e.message);
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold">Orders</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
              filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading orders...</p>
      ) : filtered.length === 0 ? (
        <p className="text-muted-foreground">No orders.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <div key={o.id} className="rounded-2xl border border-border bg-card/50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-display font-bold text-accent">#{o.order_number}</span>
                  <span className="ml-2 font-semibold">{o.customer_name}</span>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Room {o.room_number}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {o.phone}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(o.created_date).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                </div>
                <span className="font-display font-bold text-lg">₹{o.total}</span>
              </div>

              <div className="mt-2 text-sm text-muted-foreground">
                {o.items.map((it, i) => (
                  <span key={i}>{it.name} × {it.quantity}{i < o.items.length - 1 ? ", " : ""}</span>
                ))}
                <span className="ml-2 text-xs">• {o.payment_method}</span>
                {o.notes && <span className="ml-2 text-xs italic">Note: {o.notes}</span>}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <select
                  value={o.order_status}
                  onChange={(e) => update(o, "order_status", e.target.value)}
                  disabled={updating === o.id}
                  className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm"
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select
                  value={o.payment_status}
                  onChange={(e) => update(o, "payment_status", e.target.value)}
                  disabled={updating === o.id}
                  className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm"
                >
                  {PAYMENTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {updating === o.id && <Loader2 className="w-4 h-4 animate-spin text-accent" />}
                {o.notification_status && o.notification_status !== "sent" && (
                  <span className="text-[11px] rounded-full bg-amber-500/15 text-amber-400 px-2 py-0.5">Notify: {o.notification_status}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}