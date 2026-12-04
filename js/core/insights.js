import { ANALYSIS, LIMITS, PHASES, PAINS } from '../config.js';

const REGULARITY = { regular: 'regular', variable: 'a bit variable', irregular: 'irregular' };

const HEAT_PHASES = [
  { label: 'period', phases: ['menstruation'] },
  { label: 'follicular', phases: ['follicular phase'] },
  { label: 'fertile', phases: ['fertile window', 'ovulation'] },
  { label: 'luteal', phases: ['luteal phase'] }
];

function days(n) {
  return `${n} ${n === 1 ? 'day' : 'days'}`;
}

function sum(numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}

function cycleLines(cycles) {
  if (cycles.count < ANALYSIS.minCycles) {
    const lines = [`bebo needs ${ANALYSIS.minCycles} full cycles to tell how regular yours are. you have ${cycles.count} so far.`];
    if (cycles.average !== null) lines.push(`your average so far is ${days(cycles.average)}.`);
    return lines;
  }

  const [low, high] = ANALYSIS.typicalCycle;
  const lines = [`your cycles are ${REGULARITY[cycles.regularity]}. they average ${days(cycles.average)}, from ${cycles.shortest} to ${cycles.longest}.`];

  if (cycles.trend === 'longer' || cycles.trend === 'shorter') {
    lines.push(`your last ${ANALYSIS.trendCycles / 2} cycles have been ${cycles.trend} than the ${ANALYSIS.trendCycles / 2} before.`);
  }
  if (cycles.inTypicalRange === false) {
    lines.push(`the typical range is ${low} to ${high} days, so yours is outside it.`);
  }
  if (cycles.regularity === 'irregular' || cycles.inTypicalRange === false) {
    lines.push("if this is new for you, it's worth mentioning to a doctor.");
  }
  if (cycles.skipped) {
    const were = cycles.skipped === 1 ? 'cycle was' : 'cycles were';
    lines.push(`${cycles.skipped} ${were} left out for being under ${LIMITS.cycle.min} or over ${LIMITS.cycle.max} days, which usually means a period wasn't logged.`);
  }
  return lines;
}

function periodLines(periods, flow) {
  if (!periods.count) {
    return [periods.ongoing ? "your current period doesn't count until it's over." : 'log a few periods to see how long yours usually last.'];
  }

  const [low, high] = ANALYSIS.typicalPeriod;
  const spread = periods.shortest === periods.longest ? '' : ` (from ${periods.shortest} to ${periods.longest})`;
  const lines = [`your period usually lasts ${days(periods.average)}${spread}.`];

  if (periods.inTypicalRange === false) {
    lines.push(`the typical range is ${low} to ${high} days. if yours changed recently, mention it to a doctor.`);
  }
  if (flow.heaviestDay) lines.push(`flow is usually heaviest on day ${flow.heaviestDay}.`);
  return lines;
}

function dayRange({ from, to }) {
  return from === to ? `${from}` : `${from} to ${to}`;
}
function patternLines(report) {
  if (!report.logging.days) {
    return { lines: [], timing: [], note: 'log how you feel for a few cycles and bebo will start spotting patterns.' };
  }

  const lines = report.patterns.slice(0, 4).map(p =>
    `you logged ${p.item} on ${p.count} of ${p.days} days ${PHASES[p.phase].phrase}, over ${p.cycles} cycles.`
  );
  const timing = [...report.moods.items, ...report.symptoms.items]
    .filter(entry => entry.typicalDay && entry.typicalDay.to - entry.typicalDay.from <= 3)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
    .map(entry => `${entry.item}: usually around cycle day ${dayRange(entry.typicalDay)}.`);

  const note = lines.length || timing.length ? null
    : 'nothing stands out yet. patterns need a few cycles of logs, from different phases, to show up.';
  return { lines, timing, note };
}

function painLines(pain) {
  if (!pain.days) return [];
  const lines = [];
  if (pain.worstPhase) {
    lines.push(`pain is usually strongest ${PHASES[pain.worstPhase].phrase} (${pain.byPhase[pain.worstPhase].average} out of 3 on average).`);
  }
  lines.push(`you logged pain on ${days(pain.days)}: ${PAINS.map(level => `${pain.counts[level]} ${level}`).join(', ')}.`);
  return lines;
}

function glance({ cycles, periods, logging }, partner) {
  const tiles = [
    {
      label: 'avg cycle',
      value: cycles.average ?? '–',
      unit: cycles.average === null ? '' : 'days',
      note: cycles.regularity ? REGULARITY[cycles.regularity] : `${cycles.count} of ${ANALYSIS.minCycles} cycles`
    },
    {
      label: 'avg period',
      value: periods.average ?? '–',
      unit: periods.average === null ? '' : 'days',
      note: periods.inTypicalRange === null ? 'not enough yet' : periods.inTypicalRange ? 'typical' : 'outside typical'
    }
  ];

  if (!partner) {
    tiles.push({
      label: 'logged',
      value: logging.days,
      unit: logging.days === 1 ? 'day' : 'days',
      note: logging.streak >= 2 ? `${logging.streak} day streak` : `${logging.last30} in last 30`
    });
  }
  return tiles;
}

export function describe(report, partner = false) {
  return {
    glance: glance(report, partner),
    cycle: cycleLines(report.cycles),
    period: periodLines(report.periods, report.flow),
    patterns: partner
      ? { lines: [], timing: [], note: "mood and symptom logs stay on her phone, so they don't show up here." }
      : patternLines(report),
    pain: partner ? [] : painLines(report.pain)
  };
}

//cell null when phase has less logged days
export function heatRows(stats, limit = 5) {
  const columns = HEAT_PHASES.map(group => ({ label: group.label, color: PHASES[group.phases[0]].color }));

  const rows = stats.items.slice(0, limit).map(entry => ({
    item: entry.item,
    cells: HEAT_PHASES.map(group => {
      const logged = sum(group.phases.map(phase => stats.phaseDays[phase] || 0));
      if (logged < ANALYSIS.minPhaseDays) return null;

      const hits = sum(group.phases.map(phase => (entry.phases[phase] ? entry.phases[phase].count : 0)));
      return { rate: hits / logged, hits, logged };
    })
  }));

  return { columns, rows };
}
