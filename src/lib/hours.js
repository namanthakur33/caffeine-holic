export const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
export const DAY_LABELS = { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" };

export const DEFAULT_HOURS = {
  mon: { open: "16:00", close: "00:00" },
  tue: { open: "16:00", close: "00:00" },
  wed: { open: "16:00", close: "00:00" },
  thu: { open: "16:00", close: "00:00" },
  fri: { open: "16:00", close: "02:00" },
  sat: { open: "08:00", close: "02:00" },
  sun: { open: "08:00", close: "00:00" },
};

function timeToMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function formatTime12h(t) {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  let hour = h % 12;
  if (hour === 0) hour = 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

export function getStoreStatus(hours, now = new Date()) {
  const day = now.getDay();
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  const todayKey = DAY_KEYS[day];
  const yesterdayKey = DAY_KEYS[(day + 6) % 7];
  const today = hours[todayKey];
  const yesterday = hours[yesterdayKey];

  const openMin = timeToMinutes(today.open);
  let closeMin = timeToMinutes(today.close);
  if (closeMin === 0) closeMin = 24 * 60;
  const crossesMidnight = closeMin <= openMin;

  let isOpen = false;
  if (crossesMidnight) {
    if (minutesNow >= openMin) isOpen = true;
  } else {
    if (minutesNow >= openMin && minutesNow < closeMin) isOpen = true;
  }

  if (!isOpen) {
    const yOpenMin = timeToMinutes(yesterday.open);
    let yCloseMin = timeToMinutes(yesterday.close);
    if (yCloseMin === 0) yCloseMin = 24 * 60;
    const yCrosses = yCloseMin <= yOpenMin;
    if (yCrosses) {
      const spill = yCloseMin > 24 * 60 ? yCloseMin - 24 * 60 : yCloseMin;
      if (minutesNow < spill) isOpen = true;
    }
  }

  if (isOpen) {
    const closingLabel = crossesMidnight ? `${formatTime12h(today.close)} (tomorrow)` : formatTime12h(today.close);
    return { isOpen: true, message: `Open until ${closingLabel}` };
  }

  for (let i = 0; i < 8; i++) {
    const checkDay = (day + i) % 7;
    const key = DAY_KEYS[checkDay];
    const dayHours = hours[key];
    const openMinCheck = timeToMinutes(dayHours.open);
    if (i === 0 && minutesNow < openMinCheck) {
      return { isOpen: false, message: `Opens today at ${formatTime12h(dayHours.open)}` };
    }
    if (i > 0) {
      const label = i === 1 ? "tomorrow" : `on ${DAY_LABELS[key]}`;
      return { isOpen: false, message: `Opens ${label} at ${formatTime12h(dayHours.open)}` };
    }
  }
  return { isOpen: false, message: "Currently closed" };
}
