import { NOTE_MAX } from '../config.js';
import { appData, isOwner } from '../state/store.js';
import { guardCatImage } from '../ui/dashboard.js';

const SINGLE = ['flow', 'pain'];

function blankLog() {
  return { moods: [], symptoms: [], flow: null, pain: null, note: '' };
}

function isEmpty(log) {
  return !log.moods.length && !log.symptoms.length && !log.flow && !log.pain && !log.note;
}

function keep(key, log) {
  if (isEmpty(log)) {
    delete appData.logs[key];
  } else {
    appData.logs[key] = log;
  }
}

export function getLog(key) {
  return appData.logs[key] || blankLog();
}

export function logKinds(key) {
  const log = appData.logs[key];
  if (!log) return [];

  const kinds = [];
  if (log.moods.length) kinds.push('mood');
  if (log.symptoms.length || log.pain) kinds.push('symptom');
  if (log.note) kinds.push('note');
  return kinds;
}

//returns whether item ended up selected. empty days get dropped
export function toggleLogItem(key, kind, item) {
  const log = getLog(key);
  let on;

  if (SINGLE.includes(kind)) {
    on = log[kind] !== item;
    log[kind] = on ? item : null;
  } else {
    on = !log[kind].includes(item);
    log[kind] = on ? [...log[kind], item] : log[kind].filter(saved => saved !== item);
  }
  keep(key, log);
  return on;
}
export function setNote(key, text) {
  const log = getLog(key);
  log.note = text.trim().slice(0, NOTE_MAX);
  keep(key, log);
}