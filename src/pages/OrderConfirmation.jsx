import React from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, MapPin, Phone, CreditCard, StickyNote, Hash } from "lucide-react";
import OrderTimeline from "@/components/OrderTimeline";

export default function OrderConfirmation() {
  const { state } = useLocation();
  const order = state?.order;

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-2xl font-bold">No recent order found</h1>
        <p className="mt-2 text-muted-foreground">Track an order with your order number and phone.</p>
        <Link to="/track" className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Track Order</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-grain">
      <div className="max-w-2xl mx-auto px-5 py-10">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/40">
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold">ORDER CONFIRMED! ☕</h1>
          <p className="mt-2 text-muted-foreground">Your coffee is being prepared.</p>
          <p className="mt-1 font-script text-xl text-accent">We'll deliver your coffee straight to your room.</p>
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-card/50 p-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Hash className="w-4 h-4" /> Order Number</span>
            <span className="font-display text-xl font-bold text-accent">#{order.order_number}</span>
          </div>
          <div className="mt-3 space-y-2 text-sm">
            <Row icon={<MapPin className="w-4 h-4" />} label="Customer">
              {order.customer_name} • Room {order.room_number}
            </Row>
            <Row icon={<Phone className="w-4 h-4" />} label="Phone">{order.phone}</Row>
            <Row icon={<CreditCard className="w-4 h-4" />} label="Payment">{order.payment_method} after delivery</Row>
            {order.notes && <Row icon={<StickyNote className="w-4 h-4" />} label="Note">{order.notes}</Row>}
          </div>
          <div className="mt-4 border-t border-border pt-4 space-y-2">
            <p className="text-sm font-semibold">Items</p>
            {order.items.map((it, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span>{it.name} × {it.quantity}</span>
                <span className="font-semibold">₹{it.price * it.quantity}</span>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-border pt-2 mt-2">
              <span className="font-display font-bold">TOTAL</span>
              <span className="font-display font-extrabold text-xl text-accent">₹{order.total}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-border bg-card/50 p-5">
          <h2 className="font-display font-bold mb-4">Order Status</h2>
          <OrderTimeline order={order} />
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link to="/track" className="flex-1 rounded-full bg-primary py-3.5 text-center font-bold text-primary-foreground hover:bg-primary/90">
            Track Order
          </Link>
          <Link to="/" className="flex-1 rounded-full border border-border py-3.5 text-center font-bold hover:bg-secondary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function Row({ icon, label, children }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-accent">{icon}</span>
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-medium">{children}</span>
    </div>
  );
}