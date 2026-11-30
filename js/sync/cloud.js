import { SYNC_SERVER } from '../config.js';
import { appData, isOwner } from '../state/store.js';
import { encryptData } from './crypto.js';

export function mailboxUrl(mailbox) {
  return `${SYNC_SERVER}/${mailbox}`;
}

export async function postToMailbox(mailbox, text) {
  const response = await fetch(mailboxUrl(mailbox), {
    method: 'POST',
    body: text,
    headers: { 'Content-Type': 'text/plain' }
  });
  if (!response.ok) throw new Error(`sync server answered ${response.status}`);
}

export function syncPayload() {
  return { pastPeriods: appData.periodDays, cycleLength: appData.cycleLength, periodLength: appData.periodLength };
}

async function sendSnapshot() {
  if (!isOwner()) return false;

  try {
    const text = await encryptData(syncPayload(), appData.sync.key);
    await postToMailbox(appData.sync.mailbox, text);
    return true;
  } catch (error) {
    console.warn('could not sync', error);
    return false;
  }
}

let pushQueue = Promise.resolve();

export function pushToCloud() {
  pushQueue = pushQueue.then(sendSnapshot);
  return pushQueue;
}