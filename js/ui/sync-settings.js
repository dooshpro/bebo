import { DESTROYED } from '../config.js';
import { appData, saveData, isOwner, isPartner } from '../state/store.js';
import { cleanSync } from '../utils/validate.js';
import { makeKey } from '../sync/crypto.js';
import { postToMailbox, pushToCloud } from '../sync/cloud.js';
import { partnerLink, leavePartnerMode } from '../sync/partner.js';

export function fillSyncSection() {
  const partner = isPartner();
  const shared = isOwner();

  document.getElementById('owner-settings-block').hidden = partner;
  document.getElementById('backup-section').hidden = partner;
  document.getElementById('owner-sync-controls').hidden = partner;
  document.getElementById('disconnect-partner-btn').hidden = !partner;
  document.getElementById('sync-desc').textContent = partner
    ? 'you are in partner mode. this is a read-only view of her cycle.'
    : 'share an encrypted link so your partner can see your cycle.';
  document.getElementById('generate-link-btn').textContent = shared ? 'generate new link' : 'generate link';
  document.getElementById('revoke-link-btn').hidden = !shared;
  document.getElementById('link-row').hidden = !shared;
  document.getElementById('sync-link-output').value = shared ? partnerLink() : '';
}

export async function generatePartnerLink() {
  const button = document.getElementById('generate-link-btn');
  const previous = appData.sync;
  button.disabled = true;

  try {
    appData.sync = { role: 'owner', mailbox: crypto.randomUUID(), key: await makeKey() };
    if (!(await pushToCloud())) throw new Error('first push failed');
    saveData();
    if (previous.role === 'owner') postToMailbox(previous.mailbox, DESTROYED).catch(() => {});
  } catch (error) {
    appData.sync = previous;
    alert('could not create a link right now. check your connection and try again.');
  }

  button.disabled = false;
  fillSyncSection();
}

export async function revokePartnerLink() {
  if (!isOwner()) return;
  if (!confirm('revoke partner access? the current link will stop working.')) return;
  try {
    await postToMailbox(appData.sync.mailbox, DESTROYED);
  } catch (error) {
    alert('could not reach the sync server, so the link is still active. try again.');
    return;
  }
  appData.sync = cleanSync(null);
  saveData();
  fillSyncSection();
}

export async function copyPartnerLink() {
  const output = document.getElementById('sync-link-output');
  const button = document.getElementById('copy-link-btn');
  output.select();

  try {
    await navigator.clipboard.writeText(output.value);
    button.textContent = 'copied';
  } catch (error) {
    button.textContent = 'selected';
  }
  setTimeout(() => { button.textContent = 'copy'; }, 1500);
}

export function disconnectPartner() {
  if (!isPartner()) return;
  if (!confirm('disconnect from partner? this device will reset to an empty state.')) return;
  leavePartnerMode();
}