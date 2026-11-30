import { NOTIF_KEY } from '../config.js';
import { appData, isPartner, readStorage } from '../state/store.js';
import { cycleInfo } from '../core/cycle.js';
import { dateKey } from '../utils/date.js';

export async function checkReminders() {
  if (!appData.notifs.master) return;
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (!('serviceWorker' in navigator)) return;

  const now = new Date();
  const today = cycleInfo(now);
  const tomorrow = cycleInfo(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const due = [];
  const who = isPartner() ? 'her' : 'your';

  if (appData.notifs.period) {
    if (tomorrow && tomorrow.cycleDay === 1) {
      due.push(['period', `${who} period is expected tomorrow.`]);
    } else if (today && today.phase === 'late' && today.cycleDay === today.cycleLen + 1) {
      due.push(['period', `${who} period is expected today.`]);
    }
  }

  if (appData.notifs.fertile && today && today.phase === 'fertile window' && today.cycleDay === today.fertileStart) {
    due.push(['fertile', `${who} fertile window starts today.`]);
  }

  const stored = readStorage(NOTIF_KEY);
  const last = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  const todayKey = dateKey(now);
  const fresh = due.filter(([type]) => last[type] !== todayKey);
  if (fresh.length === 0) return;

  try {
    const reg = await navigator.serviceWorker.ready;
    for (const [type, body] of fresh) {
      await reg.showNotification('bebo.', { body, icon: 'favicon.png', tag: `bebo-${type}` });
      last[type] = todayKey;
    }
    localStorage.setItem(NOTIF_KEY, JSON.stringify(last));
  } catch (error) {
    console.error('could not show notification', error);
  }
}