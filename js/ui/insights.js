import { ANALYSIS } from '../config.js';
import { isPartner } from '../state/store.js';
import { analyze } from '../core/analysis.js';
import { describe, heatRows } from '../core/insights.js';
import { parseKey } from '../utils/date.js';
import { lineChart, barChart, heatTable } from './charts.js';

const paragraphs = lines => lines.map(line => `<p>${line}</p>`).join('');
const month = key => parseKey(key).toLocaleDateString('en-US', { month: 'short' }).toLowerCase();

function card(title, inner) {
  return `<section class="insight-card"><h3>${title}</h3>${inner}</section>`;
}

function tiles(list) {
  const cells = list.map(tile => `
    <div class="tile">
      <span class="tile-value">${tile.value}</span>
      ${tile.unit ? `<span class="tile-unit">${tile.unit}</span>` : ''}
      <span class="tile-label">${tile.label}</span>
      <span class="tile-note">${tile.note}</span>
    </div>`).join('');
  return `<div class="glance${list.length === 2 ? ' two' : ''}">${cells}</div>`;
}

function cycleCard(report, text) {
  const usable = report.cycles.history.filter(cycle => cycle.usable);
  let inner = paragraphs(text.cycle);

  if (usable.length >= 2) {
    const [low, high] = ANALYSIS.typicalCycle;
    const lengths = usable.map(cycle => cycle.length).join(', ');
    const chart = lineChart({
      points: usable.map(cycle => ({ label: month(cycle.start), value: cycle.length })),
      average: report.cycles.average,
      band: ANALYSIS.typicalCycle,
      summary: `cycle length over your last ${usable.length} cycles: ${lengths} days. average ${report.cycles.average}.`
    });
    const shaded = chart.includes('chart-band') ? `, shaded is the typical ${low} to ${high} days` : '';
    inner += `${chart}<p class="caption">your last ${usable.length} cycles. dashed line is your average${shaded}.</p>`;
  }
  return card('your cycle', inner);
}

function periodCard(report, text) {
  const history = report.cycles.history;
  let inner = paragraphs(text.period);

  if (history.length >= 2 && report.periods.average !== null) {
    const lengths = history.map(cycle => cycle.periodLength).join(', ');
    inner += barChart({
      bars: history.map(cycle => ({ label: month(cycle.start), value: cycle.periodLength })),
      average: report.periods.average,
      summary: `period length over your last ${history.length} periods: ${lengths} days. average ${report.periods.average}.`
    });
    inner += `<p class="caption">days of bleeding in each of your last ${history.length} periods. dashed line is your average.</p>`;
  }
  return card('your period', inner);
}

function patternsCard(text) {
  let inner = text.patterns.note ? `<p>${text.patterns.note}</p>` : paragraphs(text.patterns.lines);

  if (text.patterns.timing.length) {
    inner += `<h4>timing</h4>${paragraphs(text.patterns.timing)}`;
  }
  return card('patterns', inner);
}

function phaseCard(title, stats) {
  if (!stats.items.length) return '';

  return card(title, heatTable(heatRows(stats))
    + `<p class="caption">share of the days you logged in each phase. a dot means fewer than ${ANALYSIS.minPhaseDays} logged days there.</p>`);
}

export function renderInsights() {
  const report = analyze();
  const partner = isPartner();
  const text = describe(report, partner);
  const hasPeriods = report.periods.count > 0 || report.periods.ongoing || report.cycles.history.length > 0;

  let html;
  if (!hasPeriods) {
    html = card('nothing here yet', '<p>log a couple of periods and bebo will start working out your cycle, how long your periods last, and any patterns in how you feel.</p>');
  } else {
    html = tiles(text.glance) + cycleCard(report, text) + periodCard(report, text);
    if (!partner) {
      html += patternsCard(text) + phaseCard('mood by phase', report.moods) + phaseCard('symptoms by phase', report.symptoms);
      if (text.pain.length) html += card('pain', paragraphs(text.pain));
    } else {
      html += patternsCard(text);
    }
  }

  html += "<p class=\"insights-note\">these come from your own logs and aren't medical advice.</p>";
  document.getElementById('insights-content').innerHTML = html;
}