export function mean(list) {
  if (!list.length) return null;
  return list.reduce((sum, n) => sum + n, 0) / list.length;
}

export function percentile(sorted, p) {
  if (!sorted.length) return null;
  const pos = (sorted.length - 1) * p;
  const low = Math.floor(pos);
  const high = Math.ceil(pos);
  return sorted[low] + (sorted[high] - sorted[low]) * (pos - low);
}

export function median(list) {
  return percentile([...list].sort((a, b) => a - b), 0.5);
}

export function stdDev(list) { //sample std dev (n-1)
  if (list.length < 2) return null;
  const avg = mean(list);
  const sumSq = list.reduce((sum, n) => sum + (n - avg) ** 2, 0);
  return Math.sqrt(sumSq / (list.length - 1));
}

export function round(n, places = 1) {
  if (n === null) return null;
  const factor = 10 ** places;
  return Math.round(n * factor) / factor;
}