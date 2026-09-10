import { secrets } from "base44:runtime";

const API_VERSION = "v21.0";

export function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

export function buildOrderMessage(order) {
  const items = (order.items || [])
    .map((i) => {
      const icon = String(i.name || "").toLowerCase().includes("special") ? "🍫" : "☕";
      return `${icon} ${i.name} × ${i.quantity}`;
    })
    .join("\n");

  const rawTime = order.created_date || order.created_at || Date.now();
  const timeStr = new Date(rawTime).toLocaleString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    day: "2-digit",
    month: "short",
  });

  return [
    `🔔 NEW ORDER #${order.order_number}`,
    ``,
    `👤 Customer:`,
    `${order.customer_name}`,
    ``,
    `🚪 Room:`,
    `${order.room_number}`,
    ``,
    items,
    ``,
    `💰 Total:`,
    `₹${order.total}`,
    ``,
    `💳 Payment:`,
    `${order.payment_method} After Delivery`,
    ``,
    `📝 Note:`,
    `${order.notes || "—"}`,
    ``,
    `🕐 Order Time:`,
    `${timeStr}`,
    ``,
    `📌 Status:`,
    `${order.order_status || "ORDER PLACED"}`,
  ].join("\n");
}

export async function sendWhatsAppMessage(toPhone, message) {
  const token = secrets.get("WHATSAPP_ACCESS_TOKEN");
  const phoneNumberId = secrets.get("WHATSAPP_PHONE_NUMBER_ID");
  if (!token || !phoneNumberId) {
    return { ok: false, skipped: true, reason: "WhatsApp credentials not configured" };
  }
  const to = normalizePhone(toPhone);
  if (!to) return { ok: false, reason: "Invalid recipient number" };
  try {
    const res = await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: message },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, reason: (data.error && data.error.message) || `HTTP ${res.status}`, raw: data };
    }
    return { ok: true, messageId: data.messages && data.messages[0] && data.messages[0].id };
  } catch (e) {
    return { ok: false, reason: e.message };
  }
}

export async function notifyPartners(recipients, order) {
  if (!recipients || recipients.length === 0) {
    return { status: "skipped", details: "No active recipients", results: [] };
  }
  const message = buildOrderMessage(order);
  const results = [];
  let success = 0;
  for (const r of recipients) {
    const res = await sendWhatsAppMessage(r.phone, message);
    results.push({ name: r.name, phone: r.phone, ok: res.ok, skipped: res.skipped, reason: res.reason });
    if (res.ok) success++;
  }
  let status = "failed";
  if (success === recipients.length) status = "sent";
  else if (success > 0) status = "partial";
  else if (results.every((x) => x.skipped)) status = "skipped";
  return { status, details: `${success}/${recipients.length} delivered`, results };
}