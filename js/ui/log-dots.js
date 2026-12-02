import { logKinds } from '../core/logs.js';

export function logDotsHtml(key) {
  return logKinds(key).map(kind => `<span class="dot ${kind}"></span>`).join('');
}
