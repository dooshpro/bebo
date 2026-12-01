import { MOODS, SYMPTOMS } from '../config.js';
import { isPartner, saveData } from '../state/store.js';
import { getLog, toggleLogItem } from '../core/logs.js';
import { dateKey, parseKey } from '../utils/date.js';
import { renderDashboard } from './dashboard.js';

let activeKey = null;
let opener = null;

function chipsHtml(kind, items, picked) {
  return items.map(item => {
    const on = picked.includes(item);
    return `<button class="chip${on ? ' on' : ''}" data-kind="${kind}" data-item="${item}" aria-pressed="${on}">${item}</button>`;
  }).join('');
}

function dateLabel(key) {
  if (key === dateKey(new Date())) return 'today';
  return parseKey(key).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toLowerCase();
}

export function openLogSheet(key) {
  if (isPartner()) return;

  const log = getLog(key);
  activeKey = key;
  opener = document.activeElement;

  document.getElementById('sheet-date').textContent = dateLabel(key);
  document.getElementById('mood-chips').innerHTML = chipsHtml('moods', MOODS, log.moods);
  document.getElementById('symptom-chips').innerHTML = chipsHtml('symptoms', SYMPTOMS, log.symptoms);
  document.getElementById('log-sheet').hidden = false;
  document.getElementById('sheet-panel').focus();
}

export function toggleChip(chip) {
  if (!activeKey) return;

  const on = toggleLogItem(activeKey, chip.dataset.kind, chip.dataset.item);
  saveData();
  chip.classList.toggle('on', on);
  chip.setAttribute('aria-pressed', on);
}

export function closeLogSheet() {
  if (!activeKey) return;

  activeKey = null;
  document.getElementById('log-sheet').hidden = true;
  renderDashboard();
  if (opener) opener.focus();
}