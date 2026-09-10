import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Hash, Phone, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import OrderTimeline from "@/components/OrderTimeline";

export default function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = async () => {
    setError("");
    setOrder(null);
    if (!orderNumber || !phone) return setError("Enter your order number and phone number.");
    setLoading(true);
    try {
      const res = await base44.functions.invoke("trackOrder", { order_number: Number(orderNumber), phone });
      if (res.data?.order) setOrder(res.data.order);
      else setError(res.data?.error || "No order found.");
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "No order found.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-grain">
      <div className="max-w-xl mx-auto px-5 py-10">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold">Track Your Order</h1>
          <p className="mt-2 text-muted-foreground">Enter your order number and phone to see live status.</p>
        </div>

        <div className="rounded-2xl border border-border bg-card/50 p-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-1.5"><Hash className="w-4 h-4" /> Order Number</label>
            <input
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.replace(/\D/g, ""))}
              placeholder="1024"
              inputMode="numeric"
              className="mt-1.5 w-full rounded-xl border border-input bg-background/60 px-4 py-3 text-sm focus:border-primary outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-1.5"><Phone className="w-4 h-4" /> Phone Number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="XXXXXXXXXX"
              inputMode="tel"
              className="mt-1.5 w-full rounded-xl border border-input bg-background/60 px-4 py-3 text-sm focus:border-primary outline-none"
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button
            onClick={search}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            {loading ? "Searching..." : "Track Order"}
          </button>
        </div>

        {order && (
          <div className="mt-6 rounded-2xl border border-border bg-card/50 p-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-sm text-muted-foreground">Order</span>
              <span className="font-display text-xl font-bold text-accent">#{order.order_number}</span>
            </div>
            <div className="mt-3 space-y-2 text-sm">
              <p><span className="text-muted-foreground">Customer:</span> <span className="font-medium">{order.customer_name}</span></p>
              <p><span className="text-muted-foreground">Room:</span> <span className="font-medium">{order.room_number}</span></p>
              <div className="border-t border-border pt-2 mt-2 space-y-1">
                {order.items.map((it, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span>{it.name} × {it.quantity}</span>
                    <span className="font-semibold">₹{it.price * it.quantity}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-border pt-2">
                  <span className="font-display font-bold">TOTAL</span>
                  <span className="font-display font-extrabold text-lg text-accent">₹{order.total}</span>
                </div>
              </div>
              {order.notes && <p className="text-muted-foreground"><span>Note:</span> {order.notes}</p>}
            </div>
            <div className="mt-5">
              <h2 className="font-display font-bold mb-4">Order Status</h2>
              <OrderTimeline order={order} />
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link to="/" className="text-sm text-muted-foreground underline">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}