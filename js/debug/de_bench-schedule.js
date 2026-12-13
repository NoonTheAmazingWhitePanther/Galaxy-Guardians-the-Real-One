// → de_bench-schedule.md#file
// @role: THE MS BATTERY — three readings at three loads on a 1–7 day cycle. Three and not one because the two walls are only visible as a DIFFERENCE: what does not move between 0 and 140 is the compositor

const KEY = 'gg.bench.schedule.v1';
const DAY = 86400000;

// → de_bench-schedule.md#tests
export const TESTS = [
  { id: 'ms-0',   planets: 0,   title: 'MS \u00b7 0 planets',   recipe: 'ms-0'   },
  { id: 'ms-85',  planets: 85,  title: 'MS \u00b7 85 planets',  recipe: 'ms-85'  },
  { id: 'ms-140', planets: 140, title: 'MS \u00b7 140 planets', recipe: 'ms-140' },
];

const BY_ID = Object.fromEntries(TESTS.map(t => [t.id, t]));

function _blank() {
  return { cycleDays: 7, runs: {} };
}

function _read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return _blank();
    const o = JSON.parse(raw);
    const cy = Math.max(1, Math.min(7, (o && +o.cycleDays) || 7));
    return { cycleDays: cy, runs: (o && o.runs) || {} };
  } catch (e) {
    // → de_bench-schedule.md#read
    return _blank();
  }
}

function _write(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch (e) { return false; }
}

export const BenchSchedule = {

  TESTS,

  // → de_bench-schedule.md#benchschedule
  get cycleDays() { return _read().cycleDays; },

  setCycle(n) {
    const s = _read();
    s.cycleDays = Math.max(1, Math.min(7, (+n | 0) || 1));
    _write(s);
    return s.cycleDays;
  },

  mark(id, info) {
    if (!BY_ID[id]) return null;
    const s = _read();
    const row = {
      at: Date.now(),
      asked: BY_ID[id].planets,
      reached: (info && Number.isFinite(info.reached)) ? info.reached : null,
      device: (info && info.device) || null,
      stampable: (info && info.stampable) ?? null,
      refused: (info && info.refused) ?? null,
      noAddress: (info && info.noAddress) ?? null,
    };
    s.runs[id] = row;
    _write(s);
    return row;
  },

  clear(id) {
    const s = _read();
    if (id && BY_ID[id]) delete s.runs[id];
    else s.runs = {};
    return _write(s);
  },

  status() {
    const s = _read();
    const now = Date.now();
    const rows = TESTS.map(t => {
      const r = s.runs[t.id] || null;
      if (!r) {
        return { ...t, run: null, never: true, overdue: true,
                 ageDays: null, dueInDays: null };
      }
      const ageDays  = (now - r.at) / DAY;
      const dueInDays = s.cycleDays - ageDays;
      return { ...t, run: r, never: false, overdue: dueInDays <= 0,
               ageDays, dueInDays };
    });
    return { cycleDays: s.cycleDays, rows };
  },

  overdue() {
    return this.status().rows.filter(r => r.overdue).map(r => r.id);
  },

  dueLine() {
    const st = this.status();
    const late = st.rows.filter(r => r.overdue);
    if (!late.length) {
      const soon = st.rows.slice().sort((a, b) => a.dueInDays - b.dueInDays)[0];
      return `MS battery current \u00b7 next ${soon.id} in ${soon.dueInDays.toFixed(1)}d`;
    }
    const parts = late.map(r => r.never
      ? `${r.id} never run`
      : `${r.id} ${r.ageDays.toFixed(1)}d old`);
    return `MS BATTERY DUE (cycle ${st.cycleDays}d) \u2014 ${parts.join(' \u00b7 ')}`;
  },

  ledgerText() {
    const st = this.status();
    let out = `  cycle  ${st.cycleDays} day(s)\n\n`;
    out += '  test      asked  reached  age      due in   last run\n';
    for (const r of st.rows) {
      const age = r.never ? 'never' : r.ageDays.toFixed(1) + 'd';
      const due = r.never ? 'NOW' : (r.overdue ? 'OVERDUE' : r.dueInDays.toFixed(1) + 'd');
      const got = r.run && r.run.reached !== null ? String(r.run.reached) : '-';
      const when = r.run ? new Date(r.run.at).toISOString().slice(0, 16).replace('T', ' ') : '-';
      out += '  ' + r.id.padEnd(10) + String(r.planets).padEnd(7)
           + got.padEnd(9) + age.padEnd(9) + due.padEnd(9) + when + '\n';
    }
    const short = st.rows.filter(r => r.run && r.run.reached !== null
                                   && r.run.reached < r.planets);
    if (short.length) {
      out += '\n  REACHED < ASKED on: ' + short.map(r =>
        `${r.id} (${r.run.reached}/${r.planets})`).join(', ')
        + '\n  The particle ceiling cut the load. Those rows measure a lighter\n'
        + '  engine than their name claims.\n';
    }
    return out;
  },

  exportBlock() {
    const st = this.status();
    const head = { kind: 'gg.ms-battery', cycleDays: st.cycleDays,
                   at: new Date().toISOString(),
                   runs: Object.fromEntries(st.rows.map(r => [r.id, r.run])) };
    return JSON.stringify(head) + '\n\n' + this.ledgerText();
  },
};

export default BenchSchedule;
