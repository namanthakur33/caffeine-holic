import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const order_number = Number(body.order_number);
    const phone = String(body.phone || "").replace(/\D/g, "");
    if (!order_number || !phone)
      return Response.json({ error: "Enter your order number and phone number." }, { status: 400 });

    const orders = await base44.asServiceRole.entities.Order.filter({ order_number }, "-created_date", 5);
    const order = orders.find((o) => String(o.phone || "").replace(/\D/g, "") === phone);
    if (!order)
      return Response.json({ error: "No order found with these details." }, { status: 404 });

    return Response.json({ order });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}