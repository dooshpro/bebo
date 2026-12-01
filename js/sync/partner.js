import { MAILBOX_RE, KEY_RE, LIMITS, DESTROYED } from '../config.js';
import { appData, saveData, isOwner, isPartner, wipeStorage } from '../state/store.js';
import { cleanDates, clamp } from '../utils/validate.js';
import { decryptData } from './crypto.js';
import { mailboxUrl } from './cloud.js';

export function partnerLink() {
  const page = location.href.split(/[?#]/)[0];
  return `${page}?sync=${appData.sync.mailbox}#${appData.sync.key}`;
}

export function leavePartnerMode() {
  wipeStorage();
  location.replace(location.pathname);
}

export function joinFromLink() {
  const params = new URLSearchParams(location.search);
  if (!params.has('sync')) return;

  const mailbox = params.get('sync');
  const key = location.hash.slice(1);
  history.replaceState(null, '', location.pathname);

  if (!MAILBOX_RE.test(mailbox) || !KEY_RE.test(key)) {
    alert('that partner link looks broken. ask for a new one.');
    return;
  }

  const hasOwnData = !isPartner() && (appData.periodDays.length > 0 || isOwner());
  if (hasOwnData && !confirm('this device will switch to partner mode and its own cycle data will be removed. export a backup first if you want to keep it. continue?')) return;

  appData.periodDays = [];
  appData.logs = {};
  appData.periodLength = 5;
  appData.cycleLength = 28;
  appData.sync = { role: 'partner', mailbox, key };
  saveData();
}

let pulling = false;

export async function pullFromCloud() {
  if (!isPartner() || pulling) return false;
  pulling = true;

  try {
    const response = await fetch(mailboxUrl(appData.sync.mailbox));
    const text = (await response.text()).trim();

    if (text === DESTROYED) {
      alert('the link was revoked or replaced, so this device is being disconnected.');
      leavePartnerMode();
      return false;
    }

    const data = text ? await decryptData(text, appData.sync.key) : null;
    if (!data) return false;
    appData.periodDays = cleanDates(data.pastPeriods);
    appData.cycleLength = clamp(data.cycleLength, LIMITS.cycle, 28);
    appData.periodLength = clamp(data.periodLength, LIMITS.period, 5);
    saveData();
    return true;
  } catch (error) {
    console.warn('could not fetch her data', error);
    return false;
  } finally {
    pulling = false;
  }
}