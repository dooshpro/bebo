import { LIMITS, SCHEMA_VERSION } from '../config.js';
import { appData, isPartner } from '../state/store.js';
import { commit } from '../state/commit.js';
import { cleanDates, clamp, cleanLogs } from '../utils/validate.js';
import { dateKey } from '../utils/date.js';
import { renderDashboard } from '../ui/dashboard.js';
import { fillSettingsForm } from '../ui/settings.js';
import { renderSettingsCalendar } from '../ui/settings-calendar.js';

export function exportData() {
  if (isPartner()) return;

  const backup = {
    version: SCHEMA_VERSION,
    pastPeriods: appData.periodDays,
    cycleLength: appData.cycleLength,
    periodLength: appData.periodLength,
    logs: appData.logs
  };
  const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bebo_backup_${dateKey(new Date())}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function importData(event) {
  const input = event.target;
  const file = input.files[0];
  if (!file || isPartner()) return;

  const reader = new FileReader();
  reader.onload = loaded => {
    let imported;
    try {
      imported = JSON.parse(loaded.target.result);
    } catch (error) {
      alert('could not read that file.');
      return;
    }

    if (!imported || !Array.isArray(imported.pastPeriods)) {
      alert('that does not look like a bebo backup.');
      return;
    }

    if (imported.version > SCHEMA_VERSION) {
      alert('that backup is from a newer version of bebo. update the app first.');
      return;
    }
    appData.periodDays = cleanDates(imported.pastPeriods);
    appData.cycleLength = clamp(imported.cycleLength, LIMITS.cycle, 28);
    appData.periodLength = clamp(imported.periodLength, LIMITS.period, 5);
    if (imported.logs !== undefined) appData.logs = cleanLogs(imported.logs);
    commit();
    fillSettingsForm();
    renderSettingsCalendar();
    renderDashboard();
    alert('backup restored.');
  };
  reader.readAsText(file);
  input.value = '';
}