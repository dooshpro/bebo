import { appData, isPartner } from '../state/store.js';
import { commit } from '../state/commit.js';
import { cycleInfo } from '../core/cycle.js';
import { dateKey } from '../utils/date.js';
import { navTo } from './nav.js';
import { renderDashboard } from './dashboard.js';
import { copyPartnerLink } from './sync-settings.js';

export function handleQuickAction() {
  if (isPartner()) return;
  const info = cycleInfo(new Date());

  if (!info || info.phase === 'menstruation') {
    navTo('settings');
    return;
  }
  const today = dateKey(new Date());
  if (!appData.periodDays.includes(today)) {
    appData.periodDays.push(today);
    appData.periodDays.sort();
    commit();
    renderDashboard(); 
  }
}