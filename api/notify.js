// Vercel serverless function: /api/notify
// Called once when a new order is placed. Sends a WhatsApp message (via the
// official WhatsApp Cloud API) and/or an email (via Resend) — but only if the
// matching environment variables are set. If none are set, it does nothing
// and returns ok, so the checkout flow is never blocked by missing config.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const order = req.body;
  const results = { whatsapp: 'skipped', email: 'skipped' };

  const summary =
    `CAFFEINE HOLIC - NEW ORDER\n` +
    `Order: ${order.id || '(pending)'}\n` +
    `Customer: ${order.customerName} (${order.phone})\n` +
    `Room: ${order.room}\n` +
    `Items: ${(order.items || []).map((i) => `${i.qty}x ${i.name}`).join(', ')}\n` +
    `Total: ₹${order.total}\n` +
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`;

  // --- WhatsApp Cloud API (official Meta Business Platform) ---
  const waToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const waTo = process.env.NOTIFY_WHATSAPP_TO; // e.g. "918299378427" (no +)

  if (waToken && waPhoneId && waTo) {
    try {
      const r = await fetch(`https://graph.facebook.com/v20.0/${waPhoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${waToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: waTo,
          type: 'text',
          text: { body: summary },
        }),
      });
      results.whatsapp = r.ok ? 'sent' : `failed (${r.status})`;
    } catch (e) {
      results.whatsapp = `error: ${e.message}`;
    }
  }

  // --- Email via Resend (https://resend.com — free tier, no card needed) ---
  const resendKey = process.env.RESEND_API_KEY;
  const emailTo = process.env.NOTIFY_EMAIL_TO;
  const emailFrom = process.env.NOTIFY_EMAIL_FROM || 'orders@resend.dev';

  if (resendKey && emailTo) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: emailFrom,
          to: emailTo,
          subject: `New order ${order.id || ''} — ₹${order.total}`,
          text: summary,
        }),
      });
      results.email = r.ok ? 'sent' : `failed (${r.status})`;
    } catch (e) {
      results.email = `error: ${e.message}`;
    }
  }

  return res.status(200).json({ ok: true, results });
}
