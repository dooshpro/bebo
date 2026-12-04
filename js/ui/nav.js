import { renderDashboard } from './dashboard.js';
import { openCalendar } from './calendar.js';
import { renderInsights } from './insights.js';
import { fillSettingsForm } from './settings.js';
import { openSettingsCalendar } from './settings-calendar.js';

export function navTo(name) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active-screen');
  });
  document.getElementById(`screen-${name}`).classList.add('active-screen');
  if (name === 'dashboard') {
    renderDashboard();
  }
  if (name === 'calendar') {
    openCalendar();
  }

  if (name === 'insights') {
    renderInsights();
  }
  if (name === 'settings') {
    fillSettingsForm();
    openSettingsCalendar();
  }
}