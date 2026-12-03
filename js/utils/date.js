const DAY_MS = 86400000;

// not toISOString(): it converts to utc and can give the previous day
export function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
export function parseKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}
export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
export function addDays(date, n) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}
export function daysBetween(a, b) {
  return Math.round((b - a) / DAY_MS);
}
export function monthFromOffset(offset) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + offset, 1);
}
export function monthTitle(first) {
  return first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}