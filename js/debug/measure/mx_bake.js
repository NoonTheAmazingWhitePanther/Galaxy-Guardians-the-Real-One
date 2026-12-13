// → mx_bake.md#file
// @role: THE BAKE — six maps in, four short strings out. It is the only writer
// of the title, the subtitle, the short description and the verdict line. No
// hand-authored copy reaches a page, because a hand-authored title is a second
// producer of a fact the maps already hold

import { History } from '../history/hi_store.js';
import { LOWER_WINS } from './mx_maps.js';

const _f = (v, p = 2) => (Number.isFinite(v) ? v.toFixed(p) : '\u2014');

// → mx_bake.md#caps
// THE CAPS ARE THE POINT. A title that runs long stops being a title and
// becomes the description again, and then the board has two descriptions and
// no title. Truncation is silent and marked.
export const CAP = { title: 48, subtitle: 64, desc: 160 };

const _cut = (s, n) => {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + '\u2026';
};

// → mx_bake.md#headline
// THE HEADLINE KEY — the one number the whole record is judged on. Declared in
// selections so the operator owns it, defaulted so a record without one is
// still comparable, never guessed from whichever key happens to be largest.
export const HEADLINE_DEFAULT = 'frameMs';

export function headlineKey(rec) {
  const k = rec?.selections?.headline;
  return (typeof k === 'string' && k) ? k : HEADLINE_DEFAULT;
}

// → mx_bake.md#title
// TITLE — what was done. The first instruction is the work, so the work names
// itself; strings.title only wins when the operator declared one before the
// run, which is a selection, not a caption written afterwards.
export function bakeTitle(rec) {
  const s = rec?.strings || {};
  const first = (rec?.instructions || [])[0];
  return _cut(s.title || first || s.template || 'untitled run', CAP.title);
}

// → mx_bake.md#subtitle
// SUBTITLE — where it was done. Presenter, transport and the two rates, in
// that order, because that is the order in which a difference invalidates a
// comparison. A WebView row and a Chrome row are not two samples of one thing.
export function bakeSubtitle(rec) {
  const s = rec?.strings || {};
  const sel = rec?.selections || {};
  const bits = [
    s.presenter || 'presenter?',
    s.transport || 'transport?',
  ];
  const panel = rec?.numbers?.panelHz;
  const target = sel.targetHz;
  if (Number.isFinite(panel) && Number.isFinite(target)) {
    const div = panel / target;
    bits.push(`${panel}\u2192${target}Hz${Number.isInteger(div) ? '' : ' \u26a0uneven'}`);
  } else if (Number.isFinite(panel)) {
    bits.push(`${panel}Hz`);
  }
  return _cut(bits.join(' \u00b7 '), CAP.subtitle);
}

// → mx_bake.md#desc
// SHORT DESCRIPTION — the headline number, the spread that certifies it, and
// the two things that most often make a row incomparable: probe level and
// console state. A run measured with the probe on and a run measured with it
// off describe two different configurations, so both records say which.
export function bakeDesc(rec) {
  const key = headlineKey(rec);
  const r = rec?.results || {};
  const n = rec?.numbers || {};
  const sel = rec?.selections || {};
  const val = Number.isFinite(n[key]) ? n[key] : r[key];
  const bits = [`${key} ${_f(val)}ms`];
  if (Number.isFinite(r.spread)) bits.push(`spread \u00b1${_f(r.spread)}`);
  if (Number.isFinite(n.floor)) bits.push(`floor \u00b1${_f(n.floor)}`);
  if (Number.isFinite(r.samples)) bits.push(`${r.samples} samples`);
  bits.push(`probe ${sel.probe || '?'}`);
  bits.push(`console ${sel.console || '?'}`);
  const man = Object.keys(rec?.manuals || {}).length;
  if (man) bits.push(`${man} manual`);
  return _cut(bits.join(' \u00b7 '), CAP.desc);
}

// → mx_bake.md#stamp
export function bakeStamp(rec) {
  const d = new Date(rec?.at || Date.now());
  const iso = d.toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)}Z \u00b7 ${rec?.version || '?'} \u00b7 ord ${rec?.ord ?? '?'}`;
}

// → mx_bake.md#verdict
// BETTER OR WORSE THAN LAST TIME — delegated whole to History.delta, which
// already holds the floor band, the shell guard and the render-scale guard.
// LOWER WINS: a negative delta is the improvement and no sign is flipped on
// the way through. Re-deriving the verdict here would be a second producer of
// the same comparison and the two would drift within one session.
export function bakeVerdict(rec) {
  const key = headlineKey(rec);
  const row = {
    at: rec?.at || Date.now(),
    template: rec?.strings?.template || bakeTitle(rec),
    shell: rec?.strings?.presenter || '?',
    world: Number.isFinite(rec?.numbers?.world) ? rec.numbers.world : null,
    floor: Number.isFinite(rec?.numbers?.floor) ? rec.numbers.floor : null,
    metrics: { ...(rec?.numbers || {}), ...(rec?.results || {}) },
  };
  let d;
  try { d = History.delta(row, key); }
  catch (err) { return { verdict: 'UNKNOWN', text: `delta unavailable: ${err && err.message}` }; }

  // → mx_bake.md#word
  const word = {
    WORKED:  'BETTER',
    BROKE:   'WORSE',
    FIRST:   'FIRST',
    UNKNOWN: 'UNRESOLVED',
  }[d.verdict] || 'UNRESOLVED';
  return { ...d, word, key, lowerWins: LOWER_WINS };
}

// → mx_bake.md#bake
// THE WHOLE BAKE, ONE CALL, NO SIDE EFFECTS. It reads maps and returns
// strings. It does not paint, it does not store, and it does not sample —
// so running it twice on one record cannot change the record.
export function bake(rec) {
  const v = bakeVerdict(rec);
  return {
    title:    bakeTitle(rec),
    subtitle: bakeSubtitle(rec),
    desc:     bakeDesc(rec),
    stamp:    bakeStamp(rec),
    verdict:  v.word,
    delta:    Number.isFinite(v.d) ? v.d : null,
    deltaText: v.text || '',
    key:      v.key || headlineKey(rec),
  };
}

export default { bake, bakeTitle, bakeSubtitle, bakeDesc, bakeStamp, bakeVerdict, headlineKey, CAP };
