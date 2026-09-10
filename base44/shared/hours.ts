// Server-side business-hours logic. Mirrored (pure) in src/lib/hours.js for the client.
// The business operates in IST (UTC+5:30). The server runs in UTC, so we compute
// the current IST date/time explicitly rather than relying on the server timezone.

const IST_OFFSET_MIN = 330; // +5:30

export function istParts(now = new Date()) {
  const ist = new Date(now.getTime() + IST_OFFSET_MIN * 60000);
  return { dow: ist.getUTCDay(), hour: ist.getUTCHours(), minute: ist.getUTCMinutes() };
}

export function parseTimeToMin(t) {
  if (!t) return null;
  const parts = String(t).split(":").map(Number);
  return parts[0] * 60 + (parts[1] || 0);
}

export function isOpenNow(hours, now = new Date()) {
  if (!hours || !hours.length) return false;
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const { dow, hour, minute } = istParts(now);
  const curMin = hour * 60 + minute;
  const dayName = dayNames[dow];

  const today = hours.find((h) => h.day === dayName);
  if (today && today.is_open) {
    const openMin = parseTimeToMin(today.open_time);
    const closeMin = parseTimeToMin(today.close_time);
    if (openMin == null || closeMin == null) return false;
    if (closeMin > 24 * 60) {
      if (curMin >= openMin || curMin < closeMin - 24 * 60) return true;
    } else if (curMin >= openMin && curMin < closeMin) {
      return true;
    }
  }

  const prevName = dayNames[(dow + 6) % 7];
  const prev = hours.find((h) => h.day === prevName);
  if (prev && prev.is_open) {
    const closeMin = parseTimeToMin(prev.close_time);
    if (closeMin != null && closeMin > 24 * 60 && curMin < closeMin - 24 * 60) return true;
  }
  return false;
}

export function isBeforeGrandOpening(settings, now = new Date()) {
  if (!settings || !settings.grand_opening_iso) return false;
  return now.getTime() < new Date(settings.grand_opening_iso).getTime();
}