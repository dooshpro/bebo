import { DATE_RE, MAILBOX_RE, KEY_RE, MOODS, SYMPTOMS, FLOWS, PAINS, NOTE_MAX } from '../config.js';
import { dateKey, parseKey } from './date.js';

export function isDateKey(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  return dateKey(parseKey(value)) === value;
}
export function cleanDates(list) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter(isDateKey))].sort();
}
export function clamp(value, { min, max }, fallback) {
  return Math.min(max, Math.max(min, parseInt(value, 10) || fallback));
}
function pick(list, allowed) {
  if (!Array.isArray(list)) return [];
  return allowed.filter(item => list.includes(item));
}
export function cleanLogs(saved) {
  const logs = {};
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return logs;

  for (const [key, entry] of Object.entries(saved)) {
    if (!isDateKey(key) || !entry || typeof entry !== 'object') continue;

    const moods = pick(entry.moods, MOODS);
    const symptoms = pick(entry.symptoms, SYMPTOMS);
    const flow = FLOWS.includes(entry.flow) ? entry.flow : null;
    const pain = PAINS.includes(entry.pain) ? entry.pain : null;
    const note = typeof entry.note === 'string' ? entry.note.trim().slice(0, NOTE_MAX) : '';

    if (moods.length || symptoms.length || flow || pain || note) {
      logs[key] = { moods, symptoms, flow, pain, note };
    }
  }
  return logs;
}
export function cleanNotifs(saved) {
  const notifs = saved && typeof saved === 'object' ? saved : {};
  return { master: Boolean(notifs.master), period: notifs.period !== false, fertile: notifs.fertile !== false };
}
export function cleanSync(saved) {
  const none = { role: null, mailbox: null, key: null };
  if (!saved || typeof saved !== 'object') return none;

  const { role, mailbox, key } = saved;
  if (role !== 'owner' && role !== 'partner') return none;
  if (!MAILBOX_RE.test(mailbox) || !KEY_RE.test(key)) return none;
  return { role, mailbox, key };
}
