const pad = (n) => String(n).padStart(2, '0');

export const toKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (key, n) => {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
};

export const todayKey = () => toKey();

export const fmtTime = (hm) => {
  if (!hm) return '';
  const [h, m] = hm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${pad(m)} ${suffix}`;
};

export const fmtDay = (key, opts = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  fromKey(key).toLocaleDateString(undefined, opts);

export const shortDay = (key) => fromKey(key).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

export const weekdayLetter = (key) => fromKey(key).toLocaleDateString(undefined, { weekday: 'narrow' });

export const partOfDay = (hm) => {
  const h = Number(hm.slice(0, 2));
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  if (h < 21) return 'Evening';
  return 'Night';
};

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export const nowHM = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const daysLabel = (days) => {
  if (!days || days.length === 7 || days.length === 0) return 'Every day';
  const s = [...days].sort().join(',');
  if (s === '1,2,3,4,5') return 'Weekdays';
  if (s === '0,6') return 'Weekends';
  return days.map((d) => DAYS[d]).join(', ');
};
