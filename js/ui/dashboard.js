import { PHASES, WELCOME } from '../config.js';
import { isPartner } from '../state/store.js';
import { cycleInfo } from '../core/cycle.js';
import { hasLog } from '../core/logs.js';
import { dateKey } from '../utils/date.js';
import { renderWeekStrip } from './week-strip.js';

function setActionButton(info) {
  const dot = info ? `<span class="action-dot ${info.phase === 'menstruation' ? 'pink-bg' : 'blue-bg'}"></span> ` : '';
  const label = !info ? 'set up data' : info.phase === 'menstruation' ? 'you are on it.' : 'log period today';
  document.getElementById('quick-action-btn').innerHTML = `${dot}${label}  <img src="icon/next.png" class="btn-arrow" alt="">`;
}

function setLogButton() {
  const button = document.getElementById('log-btn');
  button.hidden = isPartner();
  button.textContent = hasLog(dateKey(new Date())) ? 'edit log' : 'how you feel';
}
export function renderDashboard() {
  const info = cycleInfo(new Date());
  const look = info ? PHASES[info.phase] : WELCOME;
  const empty = isPartner() ? 'waiting for her data to sync.' : 'tap the gear icon to log your dates.';

  document.documentElement.style.setProperty('--dynamic', look.color);
  document.getElementById('partner-prefix').hidden = !isPartner();
  document.getElementById('quick-action-btn').hidden = isPartner();
  document.getElementById('cycle-day-number').textContent = info ? info.cycleDay : '-';
  document.getElementById('cycle-phase').textContent = info ? info.phase : 'welcome';
  document.getElementById('cycle-message').textContent = info ? info.message : empty;
  document.getElementById('cat-image').src = look.image;
  setActionButton(info);
  setLogButton();
  renderWeekStrip();
}

export function guardCatImage() {
  const catImage = document.getElementById('cat-image');
  catImage.onerror = () => {
    if (!catImage.src.endsWith(WELCOME.image)) catImage.src = WELCOME.image;
  };
}
