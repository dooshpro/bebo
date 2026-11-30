import { LIMITS, SAME_PERIOD_GAP, FERTILE_BEFORE, FERTILE_AFTER, PHASES, OLD_KEY } from '../config.js';
import { parseKey, dateKey, startOfDay, daysBetween } from '../utils/date.js';
import { appData } from '../state/store.js';

function mean(numbers) {
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

export function groupPeriods() {
  const periods = [];
  for (const date of appData.periodDays.map(parseKey)) {
    const last = periods[periods.length - 1];
    if (last && daysBetween(last.end, date) <= SAME_PERIOD_GAP) {
      last.end = date;
    } else {
      periods.push({ start: date, end: date });
    }
  }
  return periods;
}

function periodLength(period) {
  return daysBetween(period.start, period.end) + 1;
}

function averages(periods) {
  const recent = periods.slice(-7);
  const gaps = [];
  const lengths = [];

  for (let i = 1; i < recent.length; i++) {
    const gap = daysBetween(recent[i - 1].start, recent[i].start);
    if (gap >= LIMITS.cycle.min && gap <= LIMITS.cycle.max) gaps.push(gap);
    lengths.push(periodLength(recent[i - 1]));
  }

  return {
    cycle: gaps.length ? Math.round(mean(gaps)) : appData.cycleLength,
    period: lengths.length ? Math.round(mean(lengths)) : appData.periodLength
  };
}

// ovulation is about 14 days before the next period
function ovulationDay(cycleLen) {
  return Math.max(1, cycleLen - 14);
}

function phaseOf(cycleDay, cycleLen, periodLen, isLogged) {
  const ovulation = ovulationDay(cycleLen);

  if (isLogged || cycleDay <= periodLen) return 'menstruation';
  if (cycleDay < ovulation - FERTILE_BEFORE) return 'follicular phase';
  if (cycleDay === ovulation) return 'ovulation';
  if (cycleDay <= ovulation + FERTILE_AFTER) return 'fertile window';
  if (cycleDay <= cycleLen) return 'luteal phase';
  return 'late';
}

export function cycleInfo(date) {
  const periods = groupPeriods();
  const target = startOfDay(date);
  const today = startOfDay(new Date());
  if (!periods.length || target < periods[0].start) return null;

  let index = periods.length - 1;
  while (periods[index].start > target) index--;

  const active = periods[index];
  const daysIn = daysBetween(active.start, target);
  let cycleDay, cycleLen, periodLen;

  if (index < periods.length - 1) {
    cycleLen = daysBetween(active.start, periods[index + 1].start);
    periodLen = periodLength(active);
    cycleDay = daysIn + 1;
  } else {
    const avg = averages(periods);
    cycleLen = avg.cycle;
    periodLen = avg.period;

    if (target <= today) {
      cycleDay = daysIn + 1;
    } else if (daysBetween(active.start, today) >= cycleLen) {
      return null;
    } else {
      cycleDay = (daysIn % cycleLen) + 1;
    }
  }

  const isLogged = appData.periodDays.includes(dateKey(target));
  const phase = phaseOf(cycleDay, cycleLen, periodLen, isLogged);
  const pastOvulation = cycleDay > ovulationDay(cycleLen);
  const message = phase === 'fertile window' && pastOvulation ? 'fertility is winding down.' : PHASES[phase].message;
  const fertileStart = ovulationDay(cycleLen) - FERTILE_BEFORE;

  return { cycleDay, cycleLen, fertileStart, phase, message };
}