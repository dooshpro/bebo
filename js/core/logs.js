import { appData } from '../state/store.js';

export function getLog(key) {
  return appData.logs[key] || { moods: [], symptoms: [] };
}

export function hasLog(key) {
  return key in appData.logs;
}

//returns whether item ended up selected. empty days get dropped
export function toggleLogItem(key, kind, item) {
  const log = getLog(key);
  const on = !log[kind].includes(item);
  log[kind] = on ? [...log[kind], item] : log[kind].filter(saved => saved !== item);

  if (log.moods.length || log.symptoms.length) {
    appData.logs[key] = log;
  } else { 
    delete appData.logs[key];
  }
  return on;
}