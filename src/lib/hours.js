// Client-side mirror of base44/shared/hours.ts (pure logic, no server imports allowed here).
// Business operates in IST (UTC+5:30). Compute IST explicitly so it works on any device timezone.

const IST_OFFSET_MIN = 330;

function istParts(now = new Date()) {
  const ist = new Date(now.getTime() + IST_OFFSET_MIN * 60000);
  return { dow: ist.getUTCDay(), hour: ist.getUTCHours(), minute: ist.getUTCMinutes() };
}

function istDate(now = new Date()) {
  return new Date(now.getTime() + IST_OFFSET_MIN * 60000);
}

export function parseTimeToMin(t) {
  if (!t) return null;
  const parts = String(t).split(":").map(Number);
  return parts[0] * 60 + (parts[1] || 0);
}

function getCloseMin(openMin, closeMin) {
  return closeMin < openMin ? closeMin + 24 * 60 : closeMin;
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
    const parsedCloseMin = parseTimeToMin(today.close_time);
    if (openMin == null || parsedCloseMin == null) return false;
    const closeMin = getCloseMin(openMin, parsedCloseMin);
    if (closeMin > 24 * 60) {
      if (curMin >= openMin || curMin < closeMin - 24 * 60) return true;
    } else if (curMin >= openMin && curMin < closeMin) {
      return true;
    }
  }

  const prevName = dayNames[(dow + 6) % 7];
  const prev = hours.find((h) => h.day === prevName);
  if (prev && prev.is_open) {
    const openMin = parseTimeToMin(prev.open_time);
    const parsedCloseMin = parseTimeToMin(prev.close_time);
    const closeMin = openMin == null || parsedCloseMin == null ? null : getCloseMin(openMin, parsedCloseMin);
    if (closeMin != null && closeMin > 24 * 60 && curMin < closeMin - 24 * 60) return true;
  }
  return false;
}

export function getNextOpening(hours, now = new Date()) {
  if (!hours || !hours.length) return null;
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  for (let i = 0; i < 8; i++) {
    const ist = istDate(now);
    ist.setUTCDate(ist.getUTCDate() + i);
    ist.setUTCHours(0, 0, 0, 0);
    const rec = hours.find((h) => h.day === dayNames[ist.getUTCDay()]);
    if (!rec || !rec.is_open) continue;
    const [oh, om] = String(rec.open_time).split(":").map(Number);
    const openIst = new Date(ist);
    openIst.setUTCHours(oh, om || 0, 0, 0);
    const openActual = new Date(openIst.getTime() - IST_OFFSET_MIN * 60000);
    if (i === 0 && openActual.getTime() <= now.getTime()) continue;
    return openActual;
  }
  return null;
}

export function formatTime(t) {
  if (!t) return "";
  const parts = String(t).split(":").map(Number);
  let h = parts[0];
  const m = parts[1] || 0;
  let ampm = "AM";
  if (h >= 24) h -= 24;
  if (h === 0) h = 12;
  else if (h === 12) ampm = "PM";
  else if (h > 12) {
    h -= 12;
    ampm = "PM";
  }
  return `${h}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function formatNextOpening(date) {
  if (!date) return "";
  const now = new Date();
  const time = date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
  const istNow = istDate(now);
  const istDate0 = new Date(date.getTime() + IST_OFFSET_MIN * 60000);
  if (istDate0.getUTCDate() === istNow.getUTCDate() && istDate0.getUTCMonth() === istNow.getUTCMonth()) return `Today ${time}`;
  const istTomorrow = istDate(now);
  istTomorrow.setUTCDate(istTomorrow.getUTCDate() + 1);
  if (istDate0.getUTCDate() === istTomorrow.getUTCDate() && istDate0.getUTCMonth() === istTomorrow.getUTCMonth()) return `Tomorrow ${time}`;
  return `${istDate0.toLocaleDateString("en-IN", { weekday: "long", timeZone: "UTC" })} ${time}`;
}