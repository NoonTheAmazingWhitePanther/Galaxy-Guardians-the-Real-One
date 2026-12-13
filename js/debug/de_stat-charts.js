// → de_stat-charts.md#file
// @role: the four ways a reading draws itself — pure renderers, no state and no panel knowledge. How a reading LOOKS, divorced from where it lives (GraphPanel) and what the number is (StatsLab)

export const CHART_TYPES = ['line', 'columns', 'rows', 'pie'];

const TAU = Math.PI * 2;

function _bounds(arr, optMin, optMax) {
  let mn = optMin, mx = optMax;
  if (mn == null || mx == null) {
    mn = Infinity; mx = -Infinity;
    for (const v of arr) { if (v < mn) mn = v; if (v > mx) mx = v; }
    if (!Number.isFinite(mn)) { mn = 0; mx = 1; }
  }
  return [mn, mx, (mx - mn) || 1];
}

// → de_stat-charts.md#palette
function _palette(base, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const hue = (i * 47) % 360;
    out.push(i === 0 && base ? base : `hsla(${hue}, 70%, 62%, 0.9)`);
  }
  return out;
}

// → de_stat-charts.md#drawline
function drawLine(ctx, x, y, w, h, view, opts = {}) {
  const s = view.series || [];
  if (s.length < 2) { _empty(ctx, x, y, w, h); return; }
  const [mn, , span] = _bounds(s, opts.min, opts.max);
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < s.length; i++) {
    const px = x + (i / (s.length - 1)) * w;
    const py = y + h - ((s[i] - mn) / span) * h;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = opts.color || view.color || 'rgba(120,220,255,0.9)';
  ctx.lineWidth = opts.lineWidth || 1.4;
  ctx.stroke();
  ctx.restore();
}

// → de_stat-charts.md#drawcolumns
function drawColumns(ctx, x, y, w, h, view, opts = {}) {
  const data = _barData(view);
  if (!data.length) { _empty(ctx, x, y, w, h); return; }
  const [mn, , span] = _bounds(data, Math.min(0, opts.min ?? 0), opts.max);
  const base = mn < 0 ? y + h - ((0 - mn) / span) * h : y + h;    // → de_stat-charts.md#base
  const gap = Math.max(1, w * 0.02);
  const bw = (w - gap * (data.length + 1)) / data.length;
  ctx.save();
  const col = opts.color || view.color || 'rgba(120,220,255,0.85)';
  for (let i = 0; i < data.length; i++) {
    const bx = x + gap + i * (bw + gap);
    const top = y + h - ((data[i] - mn) / span) * h;
    ctx.fillStyle = col;
    ctx.fillRect(bx, Math.min(top, base), bw, Math.abs(base - top) || 1);
  }
  ctx.restore();
}

// → de_stat-charts.md#drawrows
function drawRows(ctx, x, y, w, h, view, opts = {}) {
  const data = _barData(view);
  if (!data.length) { _empty(ctx, x, y, w, h); return; }
  const [mn, , span] = _bounds(data, Math.min(0, opts.min ?? 0), opts.max);
  const zero = mn < 0 ? x + ((0 - mn) / span) * w : x;
  const gap = Math.max(1, h * 0.04);
  const bh = (h - gap * (data.length + 1)) / data.length;
  ctx.save();
  const col = opts.color || view.color || 'rgba(120,220,255,0.85)';
  for (let i = 0; i < data.length; i++) {
    const by = y + gap + i * (bh + gap);
    const end = x + ((data[i] - mn) / span) * w;
    ctx.fillStyle = col;
    ctx.fillRect(Math.min(zero, end), by, Math.abs(end - zero) || 1, bh);
  }
  ctx.restore();
}

// → de_stat-charts.md#drawpie
function drawPie(ctx, x, y, w, h, view, opts = {}) {
  let parts = (view.packs && view.packs.length > 1) ? view.packs.slice() : null;
  if (!parts) {
    const v = Number.isFinite(view.value) ? view.value : 0;
    const [, mx] = _bounds(view.series && view.series.length ? view.series : [0, v || 1], 0, opts.max);
    parts = [Math.max(0, v), Math.max(0, (mx || v) - v)];
  }
  const total = parts.reduce((a, b) => a + Math.max(0, b), 0) || 1;
  const cx = x + w / 2, cy = y + h / 2;
  const r = Math.min(w, h) / 2 * 0.92;
  const rInner = r * 0.55;    // → de_stat-charts.md#rinner
  const cols = _palette(opts.color || view.color, parts.length);
  ctx.save();
  let a0 = -Math.PI / 2;
  for (let i = 0; i < parts.length; i++) {
    const frac = Math.max(0, parts[i]) / total;
    const a1 = a0 + frac * TAU;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0, a1);
    ctx.closePath();
    ctx.fillStyle = cols[i];
    ctx.fill();
    a0 = a1;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// → de_stat-charts.md#bardata
function _barData(view) {
  if (view.packs && view.packs.length) return view.packs;
  const s = view.series || [];
  if (!s.length) return [];
  return s.slice(-16);
}

function _empty(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(180,200,225,0.35)';
  ctx.font = `${Math.min(11, h * 0.4)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('—', x + w / 2, y + h / 2);
  ctx.restore();
}

const _RENDERERS = { line: drawLine, columns: drawColumns, rows: drawRows, pie: drawPie };

export const StatCharts = {
  types: CHART_TYPES,

  // → de_stat-charts.md#statcharts
  draw(type, ctx, x, y, w, h, view, opts = {}) {
    (_RENDERERS[type] || drawLine)(ctx, x, y, w, h, view, opts);
  },

  next(type) {
    const i = CHART_TYPES.indexOf(type);
    return CHART_TYPES[(i + 1) % CHART_TYPES.length];
  },

  drawLine, drawColumns, drawRows, drawPie,
};

if (typeof window !== 'undefined') window.StatCharts = StatCharts;

export default StatCharts;
