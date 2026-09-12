import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useOrdersRealtime } from "@/lib/useBusinessData";
import { ShoppingBag, IndianRupee, Clock, CheckCircle2, AlertCircle, TrendingUp } from "lucide-react";

export default function AdminDashboard() {
  const { data: orders, isLoading } = useOrdersRealtime(100);
  const [stats, setStats] = useState(null);
  const newOrders = (orders || []).filter((o) => o.order_status === "New");

  useEffect(() => {
    base44.functions.invoke("getDashboardStats", {})
      .then((r) => setStats(r.data?.stats))
      .catch(() => {});
  }, [orders]);

  const cards = [
    { label: "Today's Orders", value: stats?.todayOrders ?? 0, icon: ShoppingBag, color: "text-accent" },
    { label: "Today's Revenue", value: `₹${stats?.todayRev ?? 0}`, icon: IndianRupee, color: "text-emerald-400" },
    { label: "Pending Payments", value: `₹${stats?.pendingPayments ?? 0}`, icon: AlertCircle, color: "text-amber-400" },
    { label: "Active Orders", value: stats?.activeOrders ?? 0, icon: Clock, color: "text-sky-400" },
    { label: "Completed Orders", value: stats?.completedOrders ?? 0, icon: CheckCircle2, color: "text-emerald-400" },
    { label: "Total Revenue", value: `₹${stats?.totalRevenue ?? 0}`, icon: TrendingUp, color: "text-accent" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">Dashboard</h1>

      {newOrders.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-lg text-background animate-pulse">🛎️</span>
          <div className="flex-1">
            <p className="font-display font-bold text-accent">{newOrders.length} New Order{newOrders.length > 1 ? "s" : ""}!</p>
            <p className="text-sm text-muted-foreground">Accept and prepare them now.</p>
          </div>
          <Link to="/admin/orders" className="rounded-full bg-accent px-4 py-2 text-sm font-bold text-background hover:opacity-90">View Orders</Link>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-border bg-card/50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{c.label}</span>
              <c.icon className={`w-4 h-4 ${c.color}`} />
            </div>
            <p className={`mt-2 font-display text-2xl font-bold ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <Stat label="This Week" orders={stats?.weekOrders ?? 0} revenue={stats?.weekRev ?? 0} />
        <Stat label="This Month" orders={stats?.monthOrders ?? 0} revenue={stats?.monthRev ?? 0} />
        <Stat label="All Time" orders={stats?.totalOrders ?? 0} revenue={stats?.totalRevenue ?? 0} />
      </div>

      <div className="rounded-2xl border border-border bg-card/50 p-5">
        <h2 className="font-display font-bold mb-3">Product Units Sold</h2>
        <div className="grid grid-cols-3 gap-3 text-center">
          <Unit label="Classic" value={stats?.classicUnits ?? 0} />
          <Unit label="Special" value={stats?.specialUnits ?? 0} />
          <Unit label="Total" value={stats?.totalUnits ?? 0} />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/50 p-5">
        <h2 className="font-display font-bold mb-3">Recent Orders</h2>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : orders?.length === 0 ? (
          <p className="text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="space-y-2">
            {orders.slice(0, 8).map((o) => (
              <div key={o.id} className="flex items-center justify-between border-b border-border py-2 last:border-0">
                <div>
                  <span className="font-semibold text-sm">#{o.order_number}</span>
                  <span className="text-muted-foreground text-sm"> • {o.customer_name} • Room {o.room_number}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-accent">₹{o.total}</span>
                  <span className="block text-[11px] text-muted-foreground">{o.order_status} • {o.payment_status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, orders, revenue }) {
  return (
    <div className="rounded-2xl border border-border bg-card/50 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-xl font-bold">{orders} orders</p>
      <p className="text-sm text-accent font-semibold">₹{revenue}</p>
    </div>
  );
}

function Unit({ label, value }) {
  return (
    <div className="rounded-xl border border-border py-3">
      <p className="font-display text-2xl font-bold text-accent">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}