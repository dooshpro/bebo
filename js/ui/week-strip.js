import { cycleInfo } from '../core/cycle.js';

export function renderWeekStrip() {
  const today = new Date();
  let html = '';

  for (let i = -3; i <= 3; i++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const info = cycleInfo(date);
    const name = date.toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase();
    let dot = 'dot';
    if (i === 0) {
      dot += ' today';
    } else if (info && info.phase === 'menstruation') {
      dot += ' pink';
    } else if (info && (info.phase === 'ovulation' || info.phase === 'fertile window')) {
      dot += ' blue';
    } else if (i < 0) {
      dot += ' hollow';
    }
    html += `<div class="day-item${i === 0 ? ' active' : ''}"><span class="day-name">${name}</span><span class="day-num">${date.getDate()}</span><span class="${dot}"></span></div>`;
  }
  document.getElementById('week-strip').innerHTML = html;
}