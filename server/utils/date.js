// All schedule dates are stored as local "YYYY-MM-DD" strings so that
// the client's day is always the source of truth (no timezone drift).
const pad = (n) => String(n).padStart(2, '0');

function toKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDays(key, n) {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

function lastNDays(n, endKey = toKey()) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(addDays(endKey, -i));
  return out;
}

function dayOfWeek(key) {
  return fromKey(key).getDay();
}

function isValidKey(key) {
  return typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key);
}

module.exports = { toKey, fromKey, addDays, lastNDays, dayOfWeek, isValidKey };
