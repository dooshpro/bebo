import { STORAGE_KEY, OLD_KEY, NOTIF_KEY, LIMITS, SCHEMA_VERSION } from '../config.js';
import { cleanDates, clamp, cleanLogs, cleanNotifs, cleanSync } from '../utils/validate.js';

export function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
}

function loadData() {
  const saved = readStorage(STORAGE_KEY) || {};
  return {
    version: SCHEMA_VERSION,
    periodDays: cleanDates(saved.periodDays ?? readStorage(OLD_KEY)),
    periodLength: clamp(saved.periodLength, LIMITS.period, 5),
    cycleLength: clamp(saved.cycleLength, LIMITS.cycle, 28),
    logs: cleanLogs(saved.logs),
    notifs: cleanNotifs(saved.notifs),
    sync: cleanSync(saved.sync)
  };
}

export const appData = loadData();

export function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  } catch (error) {
    console.warn('could not save', error);
  }
}

export function wipeStorage() {
  try {
    [STORAGE_KEY, OLD_KEY, NOTIF_KEY].forEach(name => localStorage.removeItem(name));
  } catch (error) {
    console.warn('could not clear data', error);
  }
}

export function isOwner() {
  return appData.sync.role === 'owner';
}

export function isPartner() {
  return appData.sync.role === 'partner';
}
