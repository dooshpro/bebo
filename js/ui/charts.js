const W = 340;
const H = 170;
const PAD = { left: 32, right: 12, top: 22, bottom: 26 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const r1 = n => Math.round(n * 10) / 10;

function axisLabels(points, x) {
  return points.map((point, i) => {
    if (i > 0 && point.label === points[i - 1].label) return '';
    return `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${point.label}</text>`;
  }).join('');
}

function svg(summary, inner) {
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${summary}">${inner}</svg>`;
}

function niceTicks(low, high) {
  const range = high - low;
  const step = range <= 8 ? 2 : range <= 20 ? 5 : 10;
  const ticks = [];
  for (let tick = Math.ceil(low / step) * step; tick <= high; tick += step) ticks.push(tick);
  return ticks;
}

export function lineChart({ points, average, band, summary }) {
  const values = points.map(point => point.value);
  let low = Math.min(...values, average);
  let high = Math.max(...values, average);

  if (high - low < 6) {
    const mid = (low + high) / 2;
    low = mid - 3;
    high = mid + 3;
  }
  low = Math.max(0, Math.floor(low - 1));
  high = Math.ceil(high + 1);

  const x = i => r1(PAD.left + (i + 0.5) * PLOT_W / points.length);
  const y = value => r1(PAD.top + (high - value) / (high - low) * PLOT_H);

  let inner = '';

  if (band && band[1] > low && band[0] < high && (band[0] > low || band[1] < high)) {
    const top = y(Math.min(high, band[1]));
    inner += `<rect class="chart-band" x="${PAD.left}" y="${top}" width="${PLOT_W}" height="${r1(y(Math.max(low, band[0])) - top)}"/>`;
  }

  for (const tick of niceTicks(low, high)) {
    inner += `<line class="chart-grid" x1="${PAD.left}" x2="${W - PAD.right}" y1="${y(tick)}" y2="${y(tick)}"/>`;
    inner += `<text x="${PAD.left - 6}" y="${y(tick) + 4}" text-anchor="end">${tick}</text>`;
  }

  inner += `<line class="chart-avg" x1="${PAD.left}" x2="${W - PAD.right}" y1="${y(average)}" y2="${y(average)}"/>`;
  inner += `<path class="chart-line" d="${points.map((point, i) => `${i ? 'L' : 'M'}${x(i)} ${y(point.value)}`).join(' ')}"/>`;

  const last = points.length - 1;
  points.forEach((point, i) => {
    inner += `<circle class="chart-dot${i === last ? ' last' : ''}" cx="${x(i)}" cy="${y(point.value)}" r="4"/>`;
    if (points.length <= 8 || i === last) {
      inner += `<text class="chart-value" x="${x(i)}" y="${y(point.value) - 9}" text-anchor="middle">${point.value}</text>`;
    }
  });

  return svg(summary, inner + axisLabels(points, x));
}

export function barChart({ bars, average, summary }) {
  const high = Math.max(Math.max(...bars.map(bar => bar.value), average) + 1, 6);
  const slot = PLOT_W / bars.length;
  const x = i => r1(PAD.left + (i + 0.5) * slot);
  const y = value => r1(PAD.top + (high - value) / high * PLOT_H);
  let inner = `<line class="chart-base" x1="${PAD.left}" x2="${W - PAD.right}" y1="${y(0)}" y2="${y(0)}"/>`;
  inner += `<line class="chart-avg" x1="${PAD.left}" x2="${W - PAD.right}" y1="${y(average)}" y2="${y(average)}"/>`;

  const width = r1(Math.min(slot * 0.55, 26));
  bars.forEach((bar, i) => {
    inner += `<rect class="chart-bar" x="${r1(x(i) - width / 2)}" y="${y(bar.value)}" width="${width}" height="${r1(y(0) - y(bar.value))}" rx="4"/>`;
    inner += `<text class="chart-value" x="${x(i)}" y="${y(bar.value) - 5}" text-anchor="middle">${bar.value}</text>`;
  });
  return svg(summary, inner + axisLabels(bars, x));
}

function tint(hex, rate) {
  const [red, green, blue] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${red}, ${green}, ${blue}, ${r1(0.18 + 0.72 * rate)})`;
}

export function heatTable({ columns, rows }) {
  const legend = columns.map(column => `<span><i class="swatch" style="background-color: ${column.color}"></i>${column.label}</span>`).join('');
  const head = columns.map(column => `<th scope="col" title="${column.label}"><i class="swatch" style="background-color: ${column.color}"></i><span class="sr-only">${column.label}</span></th>`).join('');

  const body = rows.map(row => {
    const cells = row.cells.map((cell, i) => {
      if (!cell) return '<td class="heat-cell none" title="not enough logged days">·</td>';
      const title = `${row.item}: ${cell.hits} of ${cell.logged} logged days`;
      const style = cell.rate ? ` style="background-color: ${tint(columns[i].color, cell.rate)}"` : '';
      return `<td class="heat-cell${cell.rate ? '' : ' zero'}"${style} title="${title}">${Math.round(cell.rate * 100)}%</td>`;
    }).join('');

    return `<tr><th scope="row">${row.item}</th>${cells}</tr>`;
  }).join('');

  return `<p class="legend">${legend}</p><table class="heat"><thead><tr><td></td>${head}</tr></thead><tbody>${body}</tbody></table>`;
}


