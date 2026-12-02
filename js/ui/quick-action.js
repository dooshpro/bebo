import { isPartner } from '../state/store.js';
import { commit } from '../state/commit.js';
import { cycleInfo } from '../core/cycle.js';
import { addPeriodDay } from '../core/periods.js';
import { dateKey } from '../utils/date.js';
import { navTo } from './nav.js';
import { renderDashboard } from './dashboard.js';

export function handleQuickAction() {
  if (isPartner()) return;
  const info = cycleInfo(new Date());

  if (!info || info.phase === 'menstruation') {
    navTo('settings');
    return;
  }

  if (addPeriodDay(dateKey(new Date()))) {
    commit();
    renderDashboard();
  }
}