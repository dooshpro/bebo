import { saveData } from './store.js';
import { pushToCloud } from '../sync/cloud.js';

export function commit() {
  saveData();
  pushToCloud();
}