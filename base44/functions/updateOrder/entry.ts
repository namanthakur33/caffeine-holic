import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";

const STATUSES = [
  "Order Placed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Completed",
  "Cancelled",
];
const PAYMENTS = ["Pending", "Paid"];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== "admin")
      return Response.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { order_id, order_status, payment_status } = body;
    if (!order_id) return Response.json({ error: "Missing order id." }, { status: 400 });

    const update = {};
    if (order_status) {
      if (!STATUSES.includes(order_status))
        return Response.json({ error: "Invalid order status." }, { status: 400 });
      update.order_status = order_status;
      if (order_status === "Completed") update.payment_status = "Paid";
    }
    if (payment_status) {
      if (!PAYMENTS.includes(payment_status))
        return Response.json({ error: "Invalid payment status." }, { status: 400 });
      update.payment_status = payment_status;
    }
    if (Object.keys(update).length === 0)
      return Response.json({ error: "Nothing to update." }, { status: 400 });

    const updated = await base44.entities.Order.update(order_id, update);
    return Response.json({ ok: true, order: updated });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}