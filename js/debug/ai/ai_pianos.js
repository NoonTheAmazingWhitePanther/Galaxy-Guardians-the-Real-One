// → ai_pianos.md#file
// @role: THE PIANOS VERB — reads the draw, sim and pointer clocks in one block and answers the only question the trio was built for: are they independent

import { _pad, _f } from './ai_util.js';
import { ScreenGov } from '../../core/co_governor.js';
import { beatFit, evenRates } from '../piano/pi_core.js';

// THREE CLOCKS, ONE READING, AND THE READING IS NOT A RATE.
//
// Each Piano can report its own rate and each rate alone is nearly useless. The
// FPS Piano said 86.4fps at a 5Hz request for a whole artifact and it was not
// lying — it was reading the callback clock, and no amount of staring at that
// one number would have found it. What found it was a SECOND clock disagreeing.
//
// So this verb does not exist to print three rates. It exists to ask whether the
// three are independent, which is a question no single Piano can be asked:
//
//   DRAW quantises onto the panel beat. It must — the compositor presents on
//        vsync and nothing we do changes that.
//   SIM  must NOT. The accumulator is ours and a fixed step is a fixed step; if
//        the sim rate moves when the draw knob moves, simulation is tied to draw
//        cadence and the standing Piano live-test has its answer.
//   INPUT must NOT. The digitiser is the only clock in this app we do not
//        schedule. If pointer gaps quantise onto the panel beat, events are
//        being folded onto frames and every gesture inherits the panel's stutter.
//
// A COUPLING IS A FINDING, NOT A FAILURE. This verb reports what the beats are
// consistent with and says so in those words. Two clocks agreeing on 90Hz glass
// might be coupling; it might also be a coincidence of two independent rates
// that both happen to divide 90 evenly. The verb prints the evidence and refuses
// to rule. `panel` comes from the DRAW clock, measured, not from ScreenGov.
//
// SILENT UNTIL THE END, LIKE `rates`. Rendering one console report costs ~160ms
// in the frame that draws it, 35% of all JS in a 120-frame window. Everything
// below is collected first and printed once. ru_01.
//
// IT MEASURES NOTHING ITSELF. Every figure is read out of a ring that was being
// filled whether this verb ran or not. There is no sweep, no knob write, no
// freeze — running this cannot change what it reports, which is the one property
// `rates` cannot have and the reason both exist.
export const pianos = {
  cmd_pianos(a) {
    const sub = String(a[0] || '').toLowerCase();

    const V = (typeof window !== 'undefined' && window._VsyncProbe) || null;
    const P = (typeof window !== 'undefined' && window._PhysicsPiano) || null;
    const I = (typeof window !== 'undefined' && window._InputPiano) || null;

    if (sub === 'reset') {
      let n = 0;
      if (P) { P.reset(); n++; }
      if (I) { I.reset(); n++; }
      const T0 = (typeof window !== 'undefined' && window._TexturePiano) || null;
      if (T0) { T0.reset(); n++; }
      // THE DRAW RING IS NOT RESET HERE. V.reset() clears the four frame bands
      // that `bands`, `rates` and the FPS Piano all read; wiping them from this
      // verb would silently discard another instrument's window. Use `rates` or
      // the probe's own door if the draw ring needs clearing.
      return this._say(`${n} piano(s) reset \u00b7 draw ring untouched \u2014 use its own door`, 'good');
    }

    const missing = [];
    if (!V) missing.push('VsyncProbe');
    if (!P) missing.push('PhysicsPiano');
    if (!I) missing.push('InputPiano');
    if (missing.length === 3) return this._say('no piano doors on window \u2014 nothing has run', 'bad');

    const out = [];

    // ── DRAW ─────────────────────────────────────────────────────────────────
    // THE PANEL BEAT COMES FROM HERE AND FROM NOWHERE ELSE. ScreenGov infers Hz
    // from frame deltas and the 1.021 ZIPSTAMP records that it can be wrong in
    // exactly the situation a measurement creates. Its figure is printed beside
    // this one as a disagreement to notice, never as the authority.
    const draws = (V && typeof V.drawIntervals === 'function') ? V.drawIntervals() : [];
    const inferred = Math.round(ScreenGov?.hz || 0);
    const drawFit = beatFit(draws, inferred);
    const beat = drawFit.win ? drawFit.win.beat : null;
    const panelHz = drawFit.win ? drawFit.win.hz : null;

    let drawHz = null;
    if (draws.length >= 4) drawHz = 1000 / (draws.reduce((x, y) => x + y, 0) / draws.length);

    out.push('  ' + _pad('clock', 9) + _pad('rate', 11) + _pad('beat fit', 13) + 'note');
    out.push('  ' + _pad('draw', 9)
      + _pad(drawHz == null ? '\u2014' : _f(drawHz, 1) + 'fps', 11)
      + _pad(panelHz ? panelHz + 'Hz' : 'UNQUANTISED', 13)
      + (draws.length < 4 ? `only ${draws.length} interval(s)` : 'the panel, measured'));

    // ── SIM ──────────────────────────────────────────────────────────────────
    const pr = P ? P.rates() : null;
    if (!pr) {
      out.push('  ' + _pad('sim', 9) + _pad('\u2014', 11) + _pad('\u2014', 13) + 'under the 4-frame floor');
    } else {
      // THE SIM IS ASKED THE SAME QUESTION IN THE PANEL'S UNITS. A step rate that
      // is a whole multiple or divisor of the panel is the shape a coupled sim
      // makes; one that is not cannot be riding the frame clock.
      const k = (beat && pr.stepHz > 0) ? (1000 / pr.stepHz) / beat : null;
      const tied = k != null && Math.abs(k - Math.round(k)) < 0.02 && Math.round(k) >= 1;
      out.push('  ' + _pad('sim', 9)
        + _pad(_f(pr.stepHz, 1) + 'Hz', 11)
        + _pad(k == null ? '\u2014' : 'x' + _f(k, 2) + ' beat', 13)
        + (tied ? 'WHOLE MULTIPLE OF THE PANEL \u2014 look here' : 'not a whole multiple'));
      out.push('  ' + _pad('  live', 9)
        + _pad(_f(pr.liveHz, 1) + 'Hz', 11)
        + _pad('', 13)
        + (pr.cache > 0
            ? `${pr.cache} of ${pr.steps} steps REPLAYED from cache, not computed`
            : 'every step computed'));
    }

    // ── INPUT ────────────────────────────────────────────────────────────────
    const ir = I ? I.rates() : null;
    if (!ir) {
      out.push('  ' + _pad('input', 9) + _pad('\u2014', 11) + _pad('\u2014', 13) + 'under the 4-event floor \u2014 drag something');
    } else {
      const iFit = I.beat(inferred);
      const iHz = iFit.win ? iFit.win.hz : null;
      out.push('  ' + _pad('input', 9)
        + _pad(_f(ir.deliveredHz, 1) + 'Hz', 11)
        + _pad(iHz ? iHz + 'Hz' : 'UNQUANTISED', 13)
        + (iHz && panelHz && iHz === panelHz
            ? 'SAME BEAT AS THE PANEL \u2014 events folded onto frames'
            : 'independent of the panel beat'));
      out.push('  ' + _pad('  passed', 9)
        + _pad(_f(ir.processedHz, 1) + 'Hz', 11)
        + _pad('', 13)
        + (ir.dropPct > 0.5
            ? `InputGov dropped ${_f(ir.dropPct, 0)}% before any handler saw it`
            : 'InputGov passed everything'));
    }

    // ── TEXTURE ──────────────────────────────────────────────────────────────
    // THE ONLY SECTION THAT REPORTS A CAPABILITY RATHER THAN A RATE. Sliding is
    // built — state tween between two snapshots, then one draw — and it has two
    // silent exits. Both draw a correct picture that simply was not slid, so
    // there has never been anything to see. tween% is the reading.
    const T = (typeof window !== 'undefined' && window._TexturePiano) || null;
    const tx = T ? T.state() : null;
    if (!tx) {
      out.push('  ' + _pad('texture', 9) + _pad('\u2014', 11) + _pad('\u2014', 13) + 'under the 4-draw floor');
    } else {
      out.push('  ' + _pad('texture', 9)
        + _pad(_f(tx.tweenPct, 0) + '% slid', 11)
        + _pad('a ' + _f(tx.meanAlpha), 13)
        + (tx.tweenPct < 1
            ? 'TWEEN NEVER RAN \u2014 sliding is a no-op with a cost'
            : tx.interpPct < 99
              ? `interp null on ${_f(100 - tx.interpPct, 0)}% of draws \u2014 state buffer short`
              : 'state tween running'));
      out.push('  ' + _pad('  ring', 9)
        + _pad(tx.bufs + ' buf', 11)
        + _pad(tx.mode || '?', 13)
        + (tx.heads <= 1 && tx.bufs > 1
            ? 'HEAD NEVER MOVED \u2014 a ring that does not rotate is one buffer'
            : `${tx.heads} distinct head(s) across the window`));
    }

    out.push('');
    out.push(`  windows      draw ${draws.length} interval(s) \u00b7 sim ${pr ? pr.frames : 0} frame(s) \u00b7 input ${ir ? ir.events : 0} event(s)`);
    if (pr) out.push(`  coasting     ${_f(pr.coastPct, 0)}% of frames stepped zero times`);
    if (ir) out.push(`  pointer gap  min ${_f(ir.minGap)}ms \u00b7 med ${_f(ir.medianGap)}ms \u00b7 max ${_f(ir.maxGap)}ms \u00b7 ${ir.downs} down(s)`);

    // ── THE RULING THAT IS NOT MADE ──────────────────────────────────────────
    out.push('');
    if (!panelHz) {
      out.push('  NO PANEL BEAT. The draw ring does not quantise onto any candidate, so');
      out.push('  every "same beat" comparison above is against nothing. Report no');
      out.push('  coupling from this run.');
    } else {
      out.push(`  Panel measures ${panelHz}Hz from the draw clock. ScreenGov infers ${inferred || '?'}Hz.`);
      out.push(`  Even rates on ${panelHz}Hz: ` + evenRates(panelHz).join(', '));
      out.push('');
      out.push('  DRAW SHOULD share the panel beat. SIM AND INPUT SHOULD NOT. A shared');
      out.push('  beat is evidence of coupling, not proof of it \u2014 two independent rates');
      out.push('  that both divide the panel evenly will look identical to one that is');
      out.push('  tied. Move the draw knob and re-read: a rate that FOLLOWS is coupled.');
    }

    return this._report('PIANOS \u2014 THREE CLOCKS', out.join('\n'));
  },
};

export default pianos;
