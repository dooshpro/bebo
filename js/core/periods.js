import { appData } from '../state/store.js';

export function addPeriodDay(key) {
  if (appData.periodDays.includes(key)) return false;
  appData.periodDays.push(key);
  appData.periodDays.sort();
  return true;
}

export function removePeriodDay(key) {
  appData.periodDays = appData.periodDays.filter(saved => saved !== key);
}
