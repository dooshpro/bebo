import { LIMITS, SAME_PERIOD_GAP, ANALYSIS, MOODS, SYMPTOMS, FLOWS, PAINS } from '../config.js';
import { appData } from '../state/store.js';
import { groupPeriods, periodLength, cycleInfo } from './cycle.js';
import { dateKey, parseKey, startOfDay, daysBetween, addDays } from '../utils/date.js';
import { mean, median, percentile, stdDev, round } from '../utils/math.js';

function lengthSummary(lengths) {
  return {
    average: round(mean(lengths)),
    median: round(median(lengths)),
    shortest: lengths.length ? Math.min(...lengths) : null,
    longest: lengths.length ? Math.max(...lengths) : null
  };
}

function inRange(value, [low, high]) {
  return value === null ? null : value >= low && value <= high;
}

function regularityOf(lengths) {
  if (lengths.length < ANALYSIS.minCycles) return null;

  const spread = Math.max(...lengths) - Math.min(...lengths);
  if (spread <= ANALYSIS.regularSpread) return 'regular';
  if (spread <= ANALYSIS.variableSpread) return 'variable';
  return 'irregular';
}

function trendOf(lengths) {
  if (lengths.length < ANALYSIS.trendCycles) return null;

  const half = ANALYSIS.trendCycles / 2;
  const change = mean(lengths.slice(-half)) - mean(lengths.slice(-half * 2, -half));
  if (Math.abs(change) < ANALYSIS.trendGap) return 'steady';
  return change > 0 ? 'longer' : 'shorter';
}

export function cycleStats(periods = groupPeriods()) {
  const history = [];
  for (let i = 1; i < periods.length; i++) {
    const length = daysBetween(periods[i - 1].start, periods[i].start);
    history.push({
      start: dateKey(periods[i - 1].start),
      length,
      periodLength: periodLength(periods[i - 1]),
      usable: length >= LIMITS.cycle.min && length <= LIMITS.cycle.max
    });
  }

  const recent = history.slice(-ANALYSIS.recentCycles);
  const lengths = recent.filter(cycle => cycle.usable).map(cycle => cycle.length);
  const summary = lengthSummary(lengths);

  return {
    history: recent,
    count: lengths.length,
    skipped: recent.length - lengths.length,
    ...summary,
    spread: lengths.length ? summary.longest - summary.shortest : null,
    variation: round(stdDev(lengths)),
    inTypicalRange: inRange(summary.average, ANALYSIS.typicalCycle),
    regularity: regularityOf(lengths),
    trend: trendOf(lengths)
  };
}

export function periodStats(periods = groupPeriods(), today = new Date()) {
  const last = periods[periods.length - 1];
  const ongoing = Boolean(last) && daysBetween(last.end, startOfDay(today)) <= SAME_PERIOD_GAP;
  const closed = ongoing ? periods.slice(0, -1) : periods;

  const lengths = closed.slice(-ANALYSIS.recentCycles).map(periodLength);
  const summary = lengthSummary(lengths);

  return {
    count: lengths.length,
    ongoing,
    ...summary,
    inTypicalRange: inRange(summary.average, ANALYSIS.typicalPeriod)
  };
}

export function annotate(logs = appData.logs, periods = groupPeriods()) {
  return Object.keys(logs).sort().map(key => {
    const date = parseKey(key);
    const info = cycleInfo(date, periods);

    return {
      key,
      log: logs[key],
      phase: info ? info.phase : null,
      cycleDay: info ? info.cycleDay : null,
      cycle: info ? dateKey(addDays(date, 1 - info.cycleDay)) : null
    };
  });
}

export function itemStats(entries, kind, list) {
  const phaseDays = {};
  for (const entry of entries) {
    if (entry.phase) phaseDays[entry.phase] = (phaseDays[entry.phase] || 0) + 1;
  }

  const items = [];
  for (const item of list) {
    const hits = entries.filter(entry => entry.log[kind].includes(item));
    if (!hits.length) continue;

    const phased = hits.filter(entry => entry.phase);
    const phases = {};
    for (const entry of phased) {
      const slot = phases[entry.phase] || (phases[entry.phase] = { count: 0, cycles: new Set() });
      slot.count++;
      slot.cycles.add(entry.cycle);
    }
    for (const slot of Object.values(phases)) slot.cycles = slot.cycles.size;

    const cycles = new Set(phased.map(entry => entry.cycle)).size;
    const days = phased.map(entry => entry.cycleDay).sort((a, b) => a - b);
    const enough = days.length >= 4 && cycles >= ANALYSIS.minPatternCycles;

    items.push({
      item,
      count: hits.length,
      share: round(hits.length / entries.length, 2),
      phases,
      cycles,
      typicalDay: enough ? {
        median: round(median(days)),
        from: Math.round(percentile(days, 0.25)),
        to: Math.round(percentile(days, 0.75))
      } : null
    });
  }

  items.sort((a, b) => b.count - a.count);
  return { loggedDays: entries.length, phaseDays, items };
}

export function findPatterns(stats, kind) {
  const phasedDays = Object.values(stats.phaseDays).reduce((sum, n) => sum + n, 0);
  const patterns = [];

  for (const entry of stats.items) {
    const phasedHits = Object.values(entry.phases).reduce((sum, slot) => sum + slot.count, 0);
    if (entry.count < ANALYSIS.minCount || entry.cycles < ANALYSIS.minPatternCycles || !phasedHits) continue;

    const overall = phasedHits / phasedDays;
    let best = null;

    for (const [phase, slot] of Object.entries(entry.phases)) {
      const days = stats.phaseDays[phase];
      if (days < ANALYSIS.minPhaseDays || slot.count < 2 || slot.cycles < ANALYSIS.minPatternCycles) continue;

      const rate = slot.count / days;
      const lift = rate / overall;
      if (rate < ANALYSIS.minRate || lift < ANALYSIS.minLift) continue;

      if (!best || lift > best.lift) {
        best = { kind, item: entry.item, phase, count: slot.count, days, cycles: slot.cycles, rate: round(rate, 2), lift: round(lift) };
      }
    }
    if (best) patterns.push(best);
  }

  return patterns;
}

export function flowStats(periods = groupPeriods(), logs = appData.logs) {
  const byDay = {};

  for (const [key, log] of Object.entries(logs)) {
    if (!log.flow) continue;

    const date = parseKey(key);
    const period = periods.find(p => date >= p.start && date <= p.end);
    if (!period) continue;

    const day = daysBetween(period.start, date) + 1;
    const slot = byDay[day] || (byDay[day] = { day, days: 0, score: 0, ...Object.fromEntries(FLOWS.map(flow => [flow, 0])) });
    slot[log.flow]++;
    slot.days++;
    slot.score += FLOWS.indexOf(log.flow) + 1;
  }

  const rows = Object.values(byDay).sort((a, b) => a.day - b.day).map(({ score, ...row }) => ({ ...row, average: round(score / row.days, 2) }));
  const seen = rows.filter(row => row.days >= 2);
  const heaviest = seen.reduce((top, row) => (!top || row.average > top.average ? row : top), null);

  return {
    days: rows.reduce((sum, row) => sum + row.days, 0),
    byDay: rows,
    heaviestDay: heaviest ? heaviest.day : null
  };
}

export function painStats(entries) {
  const counts = Object.fromEntries(PAINS.map(pain => [pain, 0]));
  const phases = {};
  let days = 0;
  let total = 0;

  for (const entry of entries) {
    if (!entry.log.pain) continue;

    const score = PAINS.indexOf(entry.log.pain) + 1;
    counts[entry.log.pain]++;
    days++;
    total += score;

    if (entry.phase) {
      const slot = phases[entry.phase] || (phases[entry.phase] = { days: 0, total: 0 });
      slot.days++;
      slot.total += score;
    }
  }

  const byPhase = {};
  for (const [phase, slot] of Object.entries(phases)) {
    byPhase[phase] = { days: slot.days, average: round(slot.total / slot.days, 2) };
  }

  const enough = Object.entries(byPhase).filter(([, slot]) => slot.days >= ANALYSIS.minPhaseDays);
  const worst = enough.length >= 2 ? enough.reduce((top, row) => (row[1].average > top[1].average ? row : top)) : null;

  return {
    days,
    average: days ? round(total / days, 2) : null,
    counts,
    byPhase,
    worstPhase: worst ? worst[0] : null
  };
}

export function loggingStats(logs = appData.logs, today = new Date()) {
  const keys = Object.keys(logs).sort();
  const now = startOfDay(today);

  let cursor = dateKey(now) in logs ? now : addDays(now, -1);
  let streak = 0;
  while (dateKey(cursor) in logs) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  return {
    days: keys.length,
    last30: keys.filter(key => daysBetween(parseKey(key), now) < 30).length,
    first: keys[0] || null,
    streak
  };
}

export function analyze(today = new Date()) {
  const periods = groupPeriods();
  const entries = annotate(appData.logs, periods);
  const moods = itemStats(entries, 'moods', MOODS);
  const symptoms = itemStats(entries, 'symptoms', SYMPTOMS);

  const patterns = [...findPatterns(moods, 'moods'), ...findPatterns(symptoms, 'symptoms')]
    .sort((a, b) => b.lift - a.lift || b.rate - a.rate || b.count - a.count);

  return {
    cycles: cycleStats(periods),
    periods: periodStats(periods, today),
    logging: loggingStats(appData.logs, today),
    moods,
    symptoms,
    flow: flowStats(periods),
    pain: painStats(entries),
    patterns
  };
}