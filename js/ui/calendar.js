import { MONTH_LIMIT } from '../config.js';
import { appData, isPartner } from '../state/store.js';
import { cycleInfo } from '../core/cycle.js';
import { dateKey, startOfDay, monthFromOffset, monthTitle } from '../utils/date.js';
import { logDotsHtml } from './log-dots.js';

let monthOffset = 0;

function mutedDay(n) {
  return `<div class="cal-day muted"><span class="day-number">${n}</span></div>`;
}

function calendarDay(date) {
  const key = dateKey(date);
  const info = cycleInfo(date);
  const today = startOfDay(new Date());
  const classes = ['cal-day'];
  let circle = '';
  let dot = '';

  if (info && info.phase === 'menstruation') {
    if (appData.periodDays.includes(key) || date <= today) {
      classes.push('logged-period');
    } else {
      classes.push('pink-text');
      dot = '<span class="dot pink"></span>';
    }
  } else if (info && info.phase === 'ovulation') {
    classes.push('fertile-day', 'ovulation-day');
    circle = '<span class="ovulation-circle"></span>';
    dot = '<span class="dot blue"></span>';
  } else if (info && info.phase === 'fertile window') {
    classes.push('fertile-day');
    dot = '<span class="dot blue"></span>';
  }

  if (key === dateKey(today)) classes.push('today');

  const inner = `${circle}<span class="day-number">${date.getDate()}</span><span class="dots">${dot}${logDotsHtml(key)}</span>`;

  if (date > today || isPartner()) {
    return `<div class="${classes.join(' ')}">${inner}</div>`;
  }

  const label = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  return `<button type="button" class="${classes.join(' ')}" data-key="${key}" aria-label="${label}">${inner}</button>`;
}

export function renderCalendar() {
  const first = monthFromOffset(monthOffset);
  const year = first.getFullYear();
  const month = first.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const leading = (first.getDay() + 6) % 7; // monday-first
  const trailing = (7 - ((leading + daysInMonth) % 7)) % 7;

  let html = '';
  
  for (let i = leading - 1; i >= 0; i--) {
    html += mutedDay(daysInPrevMonth - i);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    html += calendarDay(new Date(year, month, day));
  }

  for (let n = 1; n <= trailing; n++) {
    html += mutedDay(n);
  }

  document.getElementById('calendar-grid').innerHTML = html;
  document.getElementById('calendar-month-title').textContent = monthTitle(first);
  document.getElementById('prev-month-btn').disabled = monthOffset <= -MONTH_LIMIT;
  document.getElementById('next-month-btn').disabled = monthOffset >= MONTH_LIMIT;
}

export function openCalendar() {
  monthOffset = 0;
  renderCalendar();
}

export function changeMonth(delta) {
  monthOffset += delta;
  monthOffset = Math.max(-MONTH_LIMIT, Math.min(MONTH_LIMIT, monthOffset));
  renderCalendar();
}