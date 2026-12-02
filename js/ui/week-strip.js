import { isPartner } from '../state/store.js';
import { cycleInfo } from '../core/cycle.js';
import { dateKey } from '../utils/date.js';
import { logDotsHtml } from './log-dots.js';

export function renderWeekStrip() {
  const today = new Date();
  let html = '';

  for (let i = -3; i <= 3; i++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const key = dateKey(date);
    const info = cycleInfo(date);
    const name = date.toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase();

    let phaseDot = '';
    if (i === 0) {
      phaseDot = 'today';
    } else if (info && info.phase === 'menstruation') {
      phaseDot = 'pink';
    } else if (info && (info.phase === 'ovulation' || info.phase === 'fertile window')) {
      phaseDot = 'blue';
    } else if (i < 0) {
      phaseDot = 'hollow';
    }

    const dots = `<span class="dots">${phaseDot ? `<span class="dot ${phaseDot}"></span>` : ''}${logDotsHtml(key)}</span>`;
    const inner = `<span class="day-name">${name}</span><span class="day-num">${date.getDate()}</span>${dots}`;
    const classes = `day-item${i === 0 ? ' active' : ''}`;

    if (i <= 0 && !isPartner()) {
      html += `<button type="button" class="${classes}" data-key="${key}">${inner}</button>`;
    } else {
      html += `<div class="${classes}">${inner}</div>`;
    }
  }

  document.getElementById('week-strip').innerHTML = html;
}