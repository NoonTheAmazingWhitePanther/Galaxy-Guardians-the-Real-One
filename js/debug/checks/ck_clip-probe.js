// → ck_clip-probe.md#file
// @role: D.3 — HOW MANY CHARACTERS SURVIVE A COPY, MEASURED INSTEAD OF GUESSED.
//
// PAGE_CAP_DEFAULT has been 8000 since the day it was typed. Its own comment
// says "above CAP_MAX every destination this project has met has truncated" —
// which is a memory of destinations, not a measurement of one. Every export
// budget in this project descends from that number.
//
// THE PAYLOAD LOCATES ITS OWN CUT. A random string can only report that the
// length changed. This one carries its offset every BLOCK bytes, so the readback
// reports the EXACT character the chain gave up at. That difference is the whole
// design: "shorter than I sent" is a symptom, "cut at 16384" is a finding.

export const BLOCK = 32;
export const LADDER = [1000, 2000, 4000, 8000, 16000, 32000, 64000];
export const RUNS = 3;

// → ck_clip-probe.md#payload
// [00000]ppppppppppppppppppppppppp[00032]pppp…
//
// NO NEWLINES, NO TABS, NO QUOTES, NO BACKSLASHES. Every one of those is
// something a destination may normalise, and a payload that is altered rather
// than truncated would be read as a cut at the first altered byte. Printable
// ASCII and single spaces only — a space is included ON PURPOSE because trailing
// and repeated whitespace is exactly what a chat box collapses, and if that is
// happening we want to see it.
const FILLER = 'abcdefghijklmnopqrstuvwxyz0123456789 ';

export function makePayload(n) {
  let out = '';
  let i = 0;
  while (out.length < n) {
    const mark = `[${String(i).padStart(5, '0')}]`;
    out += mark;
    for (let k = out.length; k < i + BLOCK && out.length < n; k++) {
      out += FILLER[(out.length * 7 + i) % FILLER.length];
    }
    i += BLOCK;
  }
  return out.slice(0, n);
}

// → ck_clip-probe.md#read
// THE LAST INTACT MARKER, AND THEN THE EXACT LENGTH.
//
// It reports three separate facts and never collapses them, because they have
// different causes and only one of them is "truncation":
//   · cut      — the text simply ends. A length limit.
//   · altered  — a marker is present but wrong. Something REWROTE the payload,
//                which no cap would do and which a length check cannot see.
//   · exact    — got back what went out.
export function readPayload(sent, got) {
  if (typeof got !== 'string') return { ok: false, why: 'nothing came back' };
  if (got === sent) return { ok: true, exact: true, sent: sent.length, got: got.length, cut: null, altered: false };

  let lastGood = -1, altered = false;
  for (let i = 0; i + BLOCK <= sent.length; i += BLOCK) {
    const mark = `[${String(i).padStart(5, '0')}]`;
    const at = got.indexOf(mark);
    if (at === i) { lastGood = i; continue; }
    if (at >= 0) { altered = true; break; }   // present but MOVED — something rewrote it
    break;                                     // absent — this is where it ends
  }
  return {
    ok: true, exact: false,
    sent: sent.length, got: got.length,
    cut: lastGood + BLOCK,
    altered: altered || got.length > sent.length,
    // A destination that returns MORE than was sent has added something. Rare,
    // and worth seeing rather than dividing by.
    grew: got.length > sent.length,
  };
}

// → ck_clip-probe.md#caps
// WHAT THIS SHELL CAN ACTUALLY DO, ASKED ONCE. Read at probe time and reported
// with the result, because a number produced in ASSISTED mode and a number
// produced in AUTO mode are answers to DIFFERENT QUESTIONS (see #blindspot) and
// must never be compared as if they were the same figure.
export function clipCaps() {
  const w = typeof navigator !== 'undefined' ? navigator : null;
  const secure = typeof window !== 'undefined' && !!window.isSecureContext;
  return {
    write:  !!w?.clipboard && typeof w.clipboard.writeText === 'function',
    read:   !!w?.clipboard && typeof w.clipboard.readText  === 'function',
    exec:   typeof document !== 'undefined' && typeof document.execCommand === 'function',
    secure,
    // localhost:7700 IS a secure context by spec. If this reads false the whole
    // clipboard API is likely absent and ASSISTED is the only honest mode.
    mode: (!!w?.clipboard && typeof w.clipboard.readText === 'function' && secure) ? 'auto' : 'assisted',
  };
}

// → ck_clip-probe.md#blindspot
// ru_06 — THE CHECK MUST NOT SHARE THE BUG'S BLIND SPOT, AND THIS ONE ALMOST
// DOES. There are four places the text can die:
//
//   1  the textarea it is copied FROM
//   2  writeText / execCommand inside the WebView
//   3  the Android clipboard IPC
//   4  THE APP IT IS PASTED INTO
//
// readText() measures 1–3 and is COMPLETELY BLIND TO 4. If Spck or the chat box
// is the thing truncating, an AUTO run returns clean at 64000 and the user still
// loses text — the gate certifying the exact failure it was built to find.
//
// So ASSISTED IS NOT THE DEGRADED MODE. It is the only mode that measures the
// whole chain, because the human pastes into the real destination. AUTO is a
// fast approximation of three links out of four, and every report says which
// mode produced it. A figure whose provenance is unstated is not usable.
export const BLINDSPOT =
  'AUTO measures the clipboard only. It CANNOT see truncation by the app you paste into. ' +
  'ASSISTED measures the whole chain. Neither figure is comparable to the other.';

// → ck_clip-probe.md#ladder
// THREE RUNS PER RUNG, AND THE DISAGREEMENT IS THE INTERESTING RESULT.
// If three runs at one size do not agree, the limit is not a cap — it is
// pressure, memory or focus dependent, and a single number would be a lie about
// a moving thing. That case is reported as UNSTABLE and does not set the cap.
export async function runLadder(send, receive, onStep) {
  const caps = clipCaps();
  const rows = [];
  let lastClean = 0, firstCut = null;

  for (const size of LADDER) {
    const trials = [];
    for (let r = 0; r < RUNS; r++) {
      const sent = makePayload(size);
      let got = null;
      try { await send(sent); got = await receive(sent); }
      catch (e) { trials.push({ err: String(e?.message || e) }); continue; }
      trials.push(readPayload(sent, got));
    }
    const clean = trials.filter(t => t.exact).length;
    const cuts  = trials.filter(t => t && !t.exact && t.cut != null).map(t => t.cut);
    const stable = clean === RUNS || (cuts.length === RUNS && new Set(cuts).size === 1);
    const row = { size, clean, cuts, stable, altered: trials.some(t => t?.altered) };
    rows.push(row);
    onStep?.(row);

    if (clean === RUNS) { lastClean = size; continue; }
    firstCut = size;
    break;   // the ladder is monotonic; past the first cut there is nothing to learn
  }

  // BINARY SEARCH ONLY WHEN THE RUNG WAS STABLE. Bisecting an unstable boundary
  // converges on a number that was never true twice.
  let exact = null;
  if (firstCut && lastClean && rows[rows.length - 1].stable) {
    let lo = lastClean, hi = firstCut;
    while (hi - lo > BLOCK) {
      const mid = Math.floor((lo + hi) / 2 / BLOCK) * BLOCK;
      if (mid <= lo || mid >= hi) break;
      const sent = makePayload(mid);
      let got = null;
      try { await send(sent); got = await receive(sent); } catch (_) { break; }
      const r = readPayload(sent, got);
      if (r.exact) lo = mid; else hi = mid;
    }
    exact = lo;
  }

  const unstable = rows.some(r => !r.stable);
  return {
    mode: caps.mode, caps, rows,
    lastClean, firstCut, exact,
    unstable,
    altered: rows.some(r => r.altered),
    // → ck_clip-probe.md#verdict
    // THE CAP IS NOT THE LIMIT. Landing a page exactly on the boundary means any
    // header, timestamp or newline the exporter adds pushes it over. 90% and
    // rounded down to a block, with the raw figure kept beside it so the margin
    // is visible rather than baked in.
    suggest: exact && !unstable ? Math.floor(exact * 0.9 / BLOCK) * BLOCK : null,
    blindspot: BLINDSPOT,
  };
}

export const ClipProbe = {
  BLOCK, LADDER, RUNS, BLINDSPOT,
  makePayload, readPayload, clipCaps, runLadder,
  get debugInfo() { return { ...clipCaps(), ladder: LADDER, runs: RUNS }; },
};

if (typeof window !== 'undefined') window._ClipProbe = ClipProbe;
export default ClipProbe;
