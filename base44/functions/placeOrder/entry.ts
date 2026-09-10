import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { waitUntil } from "base44:runtime";
import { notifyPartners } from "../../shared/whatsapp.ts";
import { isOpenNow, isBeforeGrandOpening } from "../../shared/hours.ts";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const { items, customer_name, room_number, phone, payment_method, notes } = body;

    if (!Array.isArray(items) || items.length === 0)
      return Response.json({ error: "Your cart is empty." }, { status: 400 });
    if (!customer_name || !String(customer_name).trim())
      return Response.json({ error: "Please enter your name." }, { status: 400 });
    if (!room_number || !String(room_number).trim())
      return Response.json({ error: "Please enter your hostel room number." }, { status: 400 });
    const phoneDigits = String(phone || "").replace(/\D/g, "");
    if (phoneDigits.length < 10)
      return Response.json({ error: "Please enter a valid phone number." }, { status: 400 });
    if (!["UPI", "Cash"].includes(payment_method))
      return Response.json({ error: "Please select a payment method." }, { status: 400 });

    const settings = (await base44.asServiceRole.entities.BusinessSettings.filter({}, "created_date", 1))[0];

    if (isBeforeGrandOpening(settings)) {
      return Response.json(
        { error: "We're not open yet! Grand opening on 12 September at 5 PM." },
        { status: 409 }
      );
    }

    if (!settings || settings.delivery_available !== false) {
      const hours = await base44.asServiceRole.entities.BusinessHours.filter({}, "sort_order", 10);
      if (!isOpenNow(hours)) {
        return Response.json(
          { error: "Sorry, we're closed right now. Please order during business hours." },
          { status: 409 }
        );
      }
    }

    const products = await base44.asServiceRole.entities.Product.filter({}, "sort_order", 50);
    const byId = {};
    products.forEach((p) => (byId[p.id] = p));

    let total = 0;
    const orderItems = [];
    for (const it of items) {
      const p = byId[it.product_id];
      if (!p) return Response.json({ error: "Invalid product in cart." }, { status: 400 });
      if (!p.is_available)
        return Response.json({ error: `${p.name} is currently unavailable.` }, { status: 400 });
      const qty = Math.floor(Number(it.quantity) || 0);
      if (qty < 1 || qty > 50)
        return Response.json({ error: "Invalid quantity." }, { status: 400 });
      total += p.price * qty;
      orderItems.push({ product_id: p.id, name: p.name, quantity: qty, price: p.price });
    }

    const recent = await base44.asServiceRole.entities.Order.filter({}, "-order_number", 1);
    let nextNum = 1001;
    if (recent && recent.length && recent[0].order_number) nextNum = recent[0].order_number + 1;

    const order = await base44.asServiceRole.entities.Order.create({
      order_number: nextNum,
      customer_name: String(customer_name).trim(),
      room_number: String(room_number).trim(),
      phone: phoneDigits,
      items: orderItems,
      total,
      payment_method,
      payment_status: "Pending",
      order_status: "Order Placed",
      notes: String(notes || "").trim(),
      notification_status: "pending",
    });

    waitUntil(
      (async () => {
        try {
          const recipients = await base44.asServiceRole.entities.NotificationRecipient.filter(
            { is_active: true },
            "sort_order",
            10
          );
          const result = await notifyPartners(recipients, order);
          await base44.asServiceRole.entities.Order.update(order.id, {
            notification_status: result.status,
            notification_details:
              result.details +
              (result.results
                ? " | " + result.results.map((r) => `${r.name}:${r.ok ? "ok" : "fail"}`).join(", ")
                : ""),
          });
        } catch (e) {
          await base44.asServiceRole.entities.Order.update(order.id, {
            notification_status: "failed",
            notification_details: e.message,
          });
        }
      })()
    );

    return Response.json({
      ok: true,
      order: {
        id: order.id,
        order_number: order.order_number,
        customer_name: order.customer_name,
        room_number: order.room_number,
        items: order.items,
        total: order.total,
        payment_method: order.payment_method,
        order_status: order.order_status,
        notes: order.notes,
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}