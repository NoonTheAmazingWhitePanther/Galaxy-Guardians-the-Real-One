// → mx_maps.md#file
// @role: THE SIX MAPS — one test is six maps and nothing else. A record with a
// seventh shape is a record no bake can read, so the shape is closed here and
// the closing is checkable

import { VERSION, VERSION_ORDINAL } from '../../core/co_version.js';

// → mx_maps.md#kinds
// SIX, NAMED, ORDERED. The order is the bake's reading order and the page's
// print order. Adding a kind is a version event, not an edit.
export const MAP_KINDS = ['numbers', 'strings', 'instructions', 'results', 'selections', 'manuals'];

// → mx_maps.md#lower-wins
// THE BIG NUMBER LAW, STATED THE WAY THIS PROJECT MEASURES IT. Every number
// this record carries is a cost: milliseconds, residual, missed beats, spikes.
// Cost does not get inverted to make a scoreboard read upward. LOWER WINS, the
// delta is mean-to-mean, and a negative delta is the improvement. Nothing here
// reverses a sign; a scoreboard that needed the sign flipped would be a second
// producer of the same fact.
export const LOWER_WINS = true;

// → mx_maps.md#blank
export function blankRecord(seed = {}) {
  return {
    ord:     VERSION_ORDINAL,
    version: VERSION,
    at:      Date.now(),

    // → mx_maps.md#numbers
    // NUMBERS — scalars only, every one a cost, every one finite. This is the
    // only map the delta reads.
    numbers: { ...(seed.numbers || {}) },

    // STRINGS — what cannot be averaged. Presenter, transport, build, world.
    strings: { ...(seed.strings || {}) },

    // INSTRUCTIONS — what was asked for, in order, before anything ran. Written
    // once at arm time and never appended during the run, so a record cannot
    // grow a reason after the fact.
    instructions: [...(seed.instructions || [])],

    // RESULTS — what came out. Means, spreads, counts.
    results: { ...(seed.results || {}) },

    // SELECTIONS — what the operator chose: target rate, probe level, console
    // state. The knobs of the experiment, not of the engine.
    selections: { ...(seed.selections || {}) },

    // MANUALS — the overrides held by hand. A run with manuals is not a run of
    // the defaults and the bake says so out loud.
    manuals: { ...(seed.manuals || {}) },
  };
}

// → mx_maps.md#shapecheck
// THE SHAPE GATE, IN THE RECORD'S OWN UNIT — and that is the weakness, so it
// is written to be dumb: it asks only whether the six keys exist and hold the
// declared type. It cannot tell whether the numbers are true. Truth is the
// gate script's job, not this one's.
export function shapeOf(rec) {
  const miss = [];
  if (!rec || typeof rec !== 'object') return { ok: false, miss: MAP_KINDS.slice() };
  for (const k of MAP_KINDS) {
    const v = rec[k];
    if (k === 'instructions') { if (!Array.isArray(v)) miss.push(k); continue; }
    if (!v || typeof v !== 'object' || Array.isArray(v)) miss.push(k);
  }
  return { ok: miss.length === 0, miss };
}

// → mx_maps.md#finite
// A NUMBERS MAP WITH A NaN IN IT IS NOT A SHORTER MAP, IT IS A LYING ONE. The
// non-finite keys come back named so the emit can refuse rather than average
// around a hole.
export function nonFinite(rec) {
  const bad = [];
  for (const [k, v] of Object.entries(rec?.numbers || {})) {
    if (!Number.isFinite(v)) bad.push(k);
  }
  return bad;
}

export default { MAP_KINDS, LOWER_WINS, blankRecord, shapeOf, nonFinite };
