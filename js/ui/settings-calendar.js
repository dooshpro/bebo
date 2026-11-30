import { appData, isPartner } from '../state/store.js';
import { commit } from '../state/commit.js';
import { dateKey, monthFromOffset, monthTitle } from '../utils/date.js';
import { renderDashboard } from './dashboard.js';

let monthOffset = 0;

export function renderSettingsCalendar() {
  const first = monthFromOffset(monthOffset);
  const year = first.getFullYear();
  const month = first.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leading = (first.getDay() + 6) % 7;

  let html = '<div></div>'.repeat(leading);

  for (let day = 1; day <= daysInMonth; day++) {
    const key = dateKey(new Date(year, month, day));
    const state = appData.periodDays.includes(key) ? 'settings-logged' : 'settings-unlogged';
    
    html += `<div class="settings-cal-day" data-key="${key}"><span class="${state}">${day}</span></div>`;
  }

  document.getElementById('settings-calendar-grid').innerHTML = html;
  document.getElementById('settings-month-title').textContent = monthTitle(first);
  document.getElementById('settings-next-month-btn').disabled = monthOffset >= 0;
}

export function openSettingsCalendar() {
  monthOffset = 0;
  renderSettingsCalendar();
}

export function changeSettingsMonth(delta) {
  monthOffset = Math.min(0, monthOffset + delta);
  renderSettingsCalendar();
}

export function toggleDay(key) {
  if (isPartner()) return;
  const isMarked = appData.periodDays.includes(key);
  if (key > dateKey(new Date()) && !isMarked) {
    alert('you cannot log a period for a future date.');
    return;
  }
  if (isMarked) {
    appData.periodDays = appData.periodDays.filter(saved => saved !== key);
  } else {
    appData.periodDays.push(key);
    appData.periodDays.sort();
  }

  commit();
  renderSettingsCalendar();
  renderDashboard();
}
