import { LIMITS } from '../config.js';
import { appData, isPartner } from '../state/store.js';
import { commit } from '../state/commit.js';
import { clamp } from '../utils/validate.js';
import { checkReminders } from '../features/notifications.js';
import { renderDashboard } from './dashboard.js';
import { fillSyncSection } from './sync-settings.js';

export function fillSettingsForm() {
  document.getElementById('setting-period-length').value = appData.periodLength;
  document.getElementById('setting-cycle-length').value = appData.cycleLength;
  const allowed = 'Notification' in window && Notification.permission === 'granted';
  const master = appData.notifs.master && allowed;
  document.getElementById('master-notif-toggle').checked = master;
  document.getElementById('sub-notifs').classList.toggle('off', !master);
  document.getElementById('notif-period').checked = appData.notifs.period;
  document.getElementById('notif-fertile').checked = appData.notifs.fertile;
  fillSyncSection();
}

export function saveSettings() {
  if (!isPartner()) {
    appData.periodLength = clamp(document.getElementById('setting-period-length').value, LIMITS.period, 5);
    appData.cycleLength = clamp(document.getElementById('setting-cycle-length').value, LIMITS.cycle, 28);
  }
  appData.notifs.period = document.getElementById('notif-period').checked;
  appData.notifs.fertile = document.getElementById('notif-fertile').checked;
  commit();
  fillSettingsForm();
  renderDashboard();
}

export async function toggleNotifications() {
  const toggle = document.getElementById('master-notif-toggle');

  if (toggle.checked) {
    if (!('Notification' in window)) {
      alert('this browser does not support notifications.');
      toggle.checked = false;
    } else if ((await Notification.requestPermission()) !== 'granted') {
      alert('notifications are blocked. turn them on in your browser settings.');
      toggle.checked = false;
    }
  }
  appData.notifs.master = toggle.checked;
  document.getElementById('sub-notifs').classList.toggle('off', !toggle.checked);
  saveSettings();
  if (toggle.checked) checkReminders();
}