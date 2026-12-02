import { MOODS, SYMPTOMS, FLOWS, PAINS } from '../config.js';
import { isPartner, saveData } from '../state/store.js';
import { commit } from '../state/commit.js';
import { cycleInfo } from '../core/cycle.js';
import { getLog, toggleLogItem, setNote } from '../core/logs.js';
import { addPeriodDay } from '../core/periods.js';
import { dateKey, parseKey, startOfDay, daysBetween } from '../utils/date.js';
import { renderDashboard } from './dashboard.js';
import { renderCalendar } from './calendar.js';

const CLOSE_MS = 160;
let activeKey = null;
let opener = null;
let openerKey = null;
let closeTimer = null;

function isOn(picked, item) {
  return Array.isArray(picked) ? picked.includes(item) : picked === item;
}

function chipsHtml(kind, items, picked) {
  return items.map(item => {
    const on = isOn(picked, item);
    return `<button class="chip${on ? ' on' : ''}" data-kind="${kind}" data-item="${item}" aria-pressed="${on}">${item}</button>`;
  }).join('');
}

function dateLabel(key) {
  const date = parseKey(key);
  const ago = daysBetween(date, startOfDay(new Date()));
  const day = ago === 0 ? 'today' : ago === 1 ? 'yesterday'
    : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toLowerCase();

  const info = cycleInfo(date);
  return info ? `${day} · cycle day ${info.cycleDay}` : day;
}

function finishClose() {
  closeTimer = null;
  const sheet = document.getElementById('log-sheet');
  sheet.hidden = true;
  sheet.classList.remove('closing');
}

export function openLogSheet(key) {
  if (isPartner() || key > dateKey(new Date())) return;

  if (closeTimer) {
    clearTimeout(closeTimer);
    finishClose();
  }

  const log = getLog(key);
  activeKey = key;
  opener = document.activeElement;
  openerKey = opener && opener.dataset ? opener.dataset.key : null;

  document.getElementById('sheet-date').textContent = dateLabel(key);
  document.getElementById('flow-chips').innerHTML = chipsHtml('flow', FLOWS, log.flow);
  document.getElementById('pain-chips').innerHTML = chipsHtml('pain', PAINS, log.pain);
  document.getElementById('mood-chips').innerHTML = chipsHtml('moods', MOODS, log.moods);
  document.getElementById('symptom-chips').innerHTML = chipsHtml('symptoms', SYMPTOMS, log.symptoms);
  document.getElementById('log-note').value = log.note;
  document.getElementById('log-sheet').hidden = false;
  document.querySelector('.sheet-body').scrollTop = 0;
  document.getElementById('sheet-panel').focus({ preventScroll: true });
}

function paintGroup(group, kind) {
  const picked = getLog(activeKey)[kind];
  group.querySelectorAll('.chip').forEach(chip => {
    const on = isOn(picked, chip.dataset.item);
    chip.classList.toggle('on', on);
    chip.setAttribute('aria-pressed', on);
  });
}

export function toggleChip(chip) {
  if (!activeKey) return;

  const { kind, item } = chip.dataset;
  const on = toggleLogItem(activeKey, kind, item);

  if (kind === 'flow' && on && addPeriodDay(activeKey)) {
    commit();
  } else {
    saveData();
  }
  paintGroup(chip.parentElement, kind);
}

export function saveNote(text) {
  if (!activeKey) return;
  setNote(activeKey, text);
  saveData();
}

function restoreFocus() {
  if (opener && opener.isConnected) {
    opener.focus({ preventScroll: true });
    return;
  }

  const again = openerKey && document.querySelector(`.screen.active-screen [data-key="${openerKey}"]`);
  if (again) again.focus({ preventScroll: true });
}

export function closeLogSheet() {
  if (!activeKey) return;

  activeKey = null;
  renderDashboard();
  renderCalendar();
  restoreFocus();

  document.getElementById('log-sheet').classList.add('closing');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  closeTimer = setTimeout(finishClose, still ? 0 : CLOSE_MS);
}