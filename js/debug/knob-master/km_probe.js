// → km_probe.md#file
// @role: PER-KNOB MS PROBE — the badge that stops saying ON and starts saying what it costs

import { MsProbe } from '../../core/co_ms-probe.js';

/* → km_probe.md#why
 * ON tells you a probe is running. It does not tell you anything about the
 * engine. A badge that can hold a number and holds a word instead is a wasted
 * badge on a screen that has none to waste.
 *
 * ═══ WHAT IS ACTUALLY BEING TIMED — READ THIS ═════════════════════════════
 *
 * A KNOB IS A VALUE. VALUES DO NOT TAKE TIME. What takes time is the work the
 * value governs, and this file cannot know what that is — it can only read
 * what MsProbe has already recorded under a label.
 *
 * So the probe toggle does not instrument anything. It SUBSCRIBES to a label
 * that already exists, chosen by the map below. A knob with no mapped label
 * reports `—` and MUST NOT report 0.00: zero is a measurement and this is the
 * absence of one, and the two must never render the same.
 *
 * THIS IS THE ru_06 SHAPE. If this file wrapped the knob's own setter to time
 * it, every reading would be the cost of writing a number — microseconds,
 * identical for every knob, and completely convincing. A probe that measures
 * its own plumbing shares its subject's blind spot. It reads the engine's
 * probes or it reads nothing.
 *
 * ═══ ru_01 — THE INSTRUMENT MUST NOT CHANGE THE EXPERIMENT ════════════════
 *
 * Reading is free; MsProbe already recorded the entry whether or not this page
 * is open. Turning a badge on adds one map lookup per repaint, and the page
 * repaints on its own clock, not the frame clock. Nothing here is allowed to
 * call MsProbe.wrap or MsProbe.call — that would add a real cost to a real
 * frame in order to draw a number about it.
 */

/* → km_probe.md#labels
 * The knob-to-label map. Deliberately partial and deliberately explicit: a
 * guessed mapping produces a confident wrong number, which is worse than a
 * dash. Rows are added when someone has confirmed on a device that the label
 * covers the work the knob governs. */
const LABELS = {
  physicsSubsteps:  'physics.step',
  physicsTimeScale: 'physics.step',
  partialRegions:   'render.partial',
  partialFill:      'render.partial',
  partialOrder:     'render.partial',
  noiseMaskN:       'render.noiseMask',
  noiseMaskFill:    'render.noiseMask',
  noiseMaskFocus:   'render.noiseMask',
  alphaPlay:        'render.blit',
  renderScale:      'render.frame',
  bakeFrameDiv:     'render.bake',
  sunBakeScale:     'render.sun',
  bodyFillBake:     'render.bodyFill',
  bodyFillScale:    'render.bodyFill',
  starCount:        'render.stars',
  starFieldScale:   'render.stars',
  guiScale:         'gui.draw',
};

const _on = new Set();

export const KnobProbe = {
  label(key) { return LABELS[key] || null; },
  mapped(key) { return !!LABELS[key]; },

  isOn(key) { return _on.has(key); },

  /** Returns the new state. Refuses to turn on what it cannot read. */
  toggle(key) {
    if (_on.has(key)) { _on.delete(key); return false; }
    if (!LABELS[key]) return false;              // no label, no lie
    _on.add(key);
    return true;
  },

  allOff() { _on.clear(); },
  get count() { return _on.size; },

  /* → km_probe.md#read
   * The badge text. Four states and they must stay visually distinct:
   *   ''       off — the badge is not drawn at all
   *   '—'      on, but nothing recorded yet this session
   *   '0.04'   on, sub-millisecond, two decimals
   *   '12.3'   on, one decimal above 10ms — trailing digits at that scale are
   *            noise dressed as precision
   */
  badge(key) {
    if (!_on.has(key)) return '';
    const label = LABELS[key];
    if (!label) return '\u2014';
    let s = null;
    try { s = MsProbe.stats ? MsProbe.stats(label) : null; } catch (_) { s = null; }
    if (!s || !Number.isFinite(s.avg) || s.calls === 0) return '\u2014';
    const ms = s.avg;
    return ms >= 10 ? ms.toFixed(1) : ms.toFixed(2);
  },

  /** For a row that wants to show its own sample count rather than guess. */
  calls(key) {
    const label = LABELS[key];
    if (!label) return 0;
    try { const s = MsProbe.stats ? MsProbe.stats(label) : null; return s?.calls || 0; }
    catch (_) { return 0; }
  },
};

export default KnobProbe;
