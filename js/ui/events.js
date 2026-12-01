import { navTo } from './nav.js';
import { handleQuickAction } from './quick-action.js';
import { changeMonth } from './calendar.js';
import { changeSettingsMonth, toggleDay } from './settings-calendar.js';
import { saveSettings, toggleNotifications } from './settings.js';
import { generatePartnerLink, revokePartnerLink, copyPartnerLink, disconnectPartner } from './sync-settings.js';
import { openLogSheet, closeLogSheet, toggleChip } from './log-sheet.js';
import { dateKey } from '../utils/date.js';
import { exportData, importData } from '../features/backup.js';

const $ = id => document.getElementById(id);

export function bindEvents() {
  document.addEventListener('click', event => {
    const nav = event.target.closest('[data-nav]');
    if (nav) navTo(nav.dataset.nav);
  });

  $('quick-action-btn').addEventListener('click', handleQuickAction);
  $('log-btn').addEventListener('click', () => openLogSheet(dateKey(new Date())));
  $('sheet-backdrop').addEventListener('click', closeLogSheet);
  $('sheet-done-btn').addEventListener('click', closeLogSheet);
  $('sheet-panel').addEventListener('click', event => {
    const chip = event.target.closest('.chip');
    if (chip) toggleChip(chip);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeLogSheet();
  });
  $('prev-month-btn').addEventListener('click', () => changeMonth(-1));
  $('next-month-btn').addEventListener('click', () => changeMonth(1));
  $('settings-prev-month-btn').addEventListener('click', () => changeSettingsMonth(-1));
  $('settings-next-month-btn').addEventListener('click', () => changeSettingsMonth(1));
  $('settings-calendar-grid').addEventListener('click', event => {
    const day = event.target.closest('[data-key]');
    if (day) toggleDay(day.dataset.key);
  });
  $('setting-period-length').addEventListener('change', saveSettings);
  $('setting-cycle-length').addEventListener('change', saveSettings);
  $('master-notif-toggle').addEventListener('change', toggleNotifications);
  $('notif-period').addEventListener('change', saveSettings);
  $('notif-fertile').addEventListener('change', saveSettings);
  $('generate-link-btn').addEventListener('click', generatePartnerLink);
  $('revoke-link-btn').addEventListener('click', revokePartnerLink);
  $('copy-link-btn').addEventListener('click', copyPartnerLink);
  $('disconnect-partner-btn').addEventListener('click', disconnectPartner);
  $('sync-link-output').addEventListener('focus', event => event.target.select());
  $('export-btn').addEventListener('click', exportData);
  $('import-btn').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', importData);
}