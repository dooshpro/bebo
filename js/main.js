import { registerServiceWorker } from './pwa.js';
import { pushToCloud } from './sync/cloud.js';
import { joinFromLink, pullFromCloud } from './sync/partner.js';
import { checkReminders } from './features/notifications.js';
import { renderDashboard, guardCatImage } from './ui/dashboard.js';
import { bindEvents } from './ui/events.js';

async function pullAndRender() {
  if (await pullFromCloud()) renderDashboard();
}
registerServiceWorker();
bindEvents();
guardCatImage();
joinFromLink();
renderDashboard();
checkReminders();
pushToCloud();
pullAndRender();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  renderDashboard();
  checkReminders();
  pushToCloud();
  pullAndRender();
});