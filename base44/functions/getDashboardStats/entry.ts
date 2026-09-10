import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== "admin")
      return Response.json({ error: "Forbidden" }, { status: 403 });

    const orders = await base44.entities.Order.filter({}, "-created_date", 500);

    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startWeek = startToday - 6 * 24 * 60 * 60 * 1000;
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    let todayOrders = 0, todayRev = 0, weekOrders = 0, weekRev = 0, monthOrders = 0, monthRev = 0;
    let pendingPayments = 0, activeOrders = 0, completedOrders = 0, cancelledOrders = 0;
    let classicUnits = 0, specialUnits = 0, totalUnits = 0, totalRevenue = 0;

    orders.forEach((o) => {
      const t = new Date(o.created_date).getTime();
      const total = o.total || 0;
      const cancelled = o.order_status === "Cancelled";
      if (t >= startToday) { todayOrders++; todayRev += total; }
      if (t >= startWeek) { weekOrders++; weekRev += total; }
      if (t >= startMonth) { monthOrders++; monthRev += total; }
      if (o.payment_status === "Pending" && !cancelled) pendingPayments += total;
      if (["Order Placed", "Preparing", "Out for Delivery", "Delivered"].includes(o.order_status)) activeOrders++;
      if (o.order_status === "Completed") completedOrders++;
      if (cancelled) cancelledOrders++;
      if (!cancelled) totalRevenue += total;
      (o.items || []).forEach((it) => {
        totalUnits += it.quantity;
        if (String(it.name).toLowerCase().includes("special")) specialUnits += it.quantity;
        else classicUnits += it.quantity;
      });
    });

    return Response.json({
      stats: {
        todayOrders, todayRev, weekOrders, weekRev, monthOrders, monthRev,
        pendingPayments, activeOrders, completedOrders, cancelledOrders,
        classicUnits, specialUnits, totalUnits, totalRevenue,
        totalOrders: orders.length,
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}