// check-carry.mjs — the gate on the clipboard port.
//
// ═══ WHY THIS ONE MATTERS MORE THAN MOST ══════════════════════════════════
//
// On a device with no reachable files, `carry` is not a convenience — it is
// the ONLY way work leaves the machine. A bug here does not degrade an
// experience, it destroys a session, and it destroys it INVISIBLY: a chunker
// that drops a line still produces five parts that all copy successfully and
// all paste cleanly. The user finds out much later, somewhere else, with the
// original already gone.
//
// So the properties below are asserted by round trip rather than by example.
// Every case cuts real text, rejoins it, and demands the result be BYTE-EQUAL
// to what went in. A test that only checked "five parts came out" would pass
// on every one of the bugs worth catching.
//
// Pure and deterministic — no DOM, no clipboard, no timing. 5 consecutive runs
// is a sufficient statement of it (/CLAUDE.md 6.1).
//
//   node scripts/check-carry.mjs
import { carryChunks, carryJoin, ggHash } from '../js/debug/ai/carry/cy_chunk.js';

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

const text = (lines) =>
  Array.from({ length: lines }, (_, i) =>
    `line ${i} ${'\u2588'.repeat(i % 7)} ${'x'.repeat(1 + (i * 37) % 180)} ${(i * 1.37).toFixed(4)}`
  ).join('\n');

const SIZES = [0, 1, 2, 9, 40, 300, 2000];
const MAXES = [2000, 4000, 8000, 20000, 60000];

for (const lines of SIZES) {
  const src = text(lines);
  for (const max of MAXES) {
    const parts = carryChunks(src, max);
    const tag = `${lines} lines @ max ${max}`;

    // 1 · THE CEILING IS NEVER BROKEN. A part that exceeds the ceiling it
    //     advertises in its own header is the failure this whole channel
    //     exists to prevent, restated one layer down.
    claim(parts.every(p => p.chars <= max), `${tag}: every part is <= ${max} chars`);

    // 2 · EVERY PART KNOWS THE WHOLE. Part 3 alone must be enough to learn
    //     that parts 1, 2, 4 and 5 exist, or a reader cannot detect a loss.
    claim(parts.every(p => p.n === parts.length), `${tag}: every part states the true total`);
    claim(parts.every((p, k) => p.i === k + 1),   `${tag}: parts are numbered 1..n with no gap`);
    claim(new Set(parts.map(p => p.id)).size === 1, `${tag}: all parts share one carry id`);

    // 3 · LOSSLESS. The property that matters. Joined in order, and joined
    //     out of order with junk between, must both reproduce the source
    //     exactly — not approximately, not modulo whitespace.
    const inOrder = carryJoin(parts.map(p => p.wrapped).join('\n'));
    claim(inOrder.intact && inOrder.text === src, `${tag}: round trip in order is byte-equal`);

    const shuffled = [...parts].reverse().map(p => p.wrapped).join('\n\nchat noise\n\n');
    const outOfOrder = carryJoin(shuffled);
    claim(outOfOrder.intact && outOfOrder.text === src,
      `${tag}: round trip reversed, with junk between, is byte-equal`);
  }
}

// 4 · A LINE LONGER THAN THE WHOLE BUDGET. Rare, but a transcript can hold a
//     single enormous JSON line, and a chunker that loops forever or welds a
//     newline into the middle of a number is worse than one that refuses.
{
  const src = 'y'.repeat(30000);
  const parts = carryChunks(src, 1000);
  const j = carryJoin(parts.map(p => p.wrapped).join('\n'));
  claim(parts.length > 1, 'one over-long line is hard-split into several parts');
  claim(parts.every(p => p.chars <= 1000), 'hard-split parts still respect the ceiling');
  claim(j.intact && j.text === src, 'hard-split parts weld back with NO inserted newline');
}

// 5 · LOSS IS DETECTED BY NAME. The whole reason for the hashes. Silence here
//     would mean a user restoring four fifths of a vault over a whole one.
{
  const parts = carryChunks(text(400), 3000);
  const missing = carryJoin(parts.filter(p => p.i !== 2).map(p => p.wrapped).join('\n'));
  claim(missing.missing.includes(2) && !missing.intact, 'a missing part is named, not silently joined');

  const cut = parts.map(p => p.i === 3 ? p.wrapped.slice(0, p.wrapped.length - 40) : p.wrapped).join('\n');
  const trunc = carryJoin(cut);
  claim(!trunc.intact, 'a truncated part never reports intact');

  const edited = parts.map(p => p.wrapped).join('\n').replace('line 10 ', 'line 10! ');
  claim(!carryJoin(edited).intact, 'an edited payload never reports intact');

  claim(carryJoin('nothing here at all').n === 0, 'text with no parts reports zero, not a false join');
}

// 6 · TWO CARRIES CANNOT BE SPLICED. Different payloads get different ids, and
//     an id mismatch must not be quietly absorbed.
{
  const a = carryChunks(text(200), 2500);
  const b = carryChunks(text(201), 2500);
  claim(a[0].id !== b[0].id, 'two different payloads get different carry ids');
  const mixed = carryJoin([a[0].wrapped, b[1] ? b[1].wrapped : b[0].wrapped].join('\n'));
  claim(!mixed.intact, 'parts from two different carries never join as intact');
}

// 7 · THE HASH IS STABLE. It is written into every header; if it drifted
//     between versions, yesterday's copied parts would stop landing.
claim(ggHash('') === ggHash(''), 'hash is deterministic');
claim(ggHash('gg') !== ggHash('gh'), 'hash separates near-identical input');
claim(/^[0-9a-f]{8}$/.test(ggHash('anything')), 'hash is 8 lowercase hex chars');

// 8 · THE KNOB IS DECLARED. The ceiling is read from ManualOverrides, and an
//     undeclared key would read its default forever and swallow every write —
//     exactly how queOpsPostLane shipped four times unusable.
{
  const { KNOBS } = await import('../js/core/governor/gv_knobs.js');
  claim(Object.hasOwn(KNOBS, 'carryChunkChars'), 'carryChunkChars is DECLARED in gv_knobs.js');
  claim(KNOBS.carryChunkChars?.value >= 2000, 'carryChunkChars has a sane default');
}

// ── 9 · PORTABILITY · what crosses and what must not ──────────────────────
// The cross-device restore is destructive and irreversible on a machine with
// no files. Every claim here is about a key going to the WRONG class, which
// is a failure that restores silently and looks correct.
{
  const { classifyKey, classifyStore, splitPrefs, DEVICE_KNOBS } =
    await import('../js/debug/ai/carry/cy_class.js');

  // The corpus must never be overwritable. It is the one thing here that
  // cannot be regenerated, and on a device with no files there is nothing to
  // restore it from.
  claim(classifyKey('gg-test-history').cls === 'MERGE', 'the test history is MERGE, never overwritten');
  claim(classifyKey('gg-bench-2026').cls === 'MERGE', 'benchmark records are MERGE by prefix');

  // These describe THIS machine. Crossing them wastes a fast device or pushes
  // a slow one under its floor, invisibly in both directions.
  for (const k of ['gg-ai-console-frame', 'gg_best_prefs', 'gg-session-clock', 'gg-webview-warned'])
    claim(classifyKey(k).cls === 'LOCAL', `${k} is LOCAL and does not cross`);

  // Authored by the person. Layouts are grid cells, so they are portable by
  // construction rather than by luck.
  for (const k of ['gg-gui-layouts-P', 'gg_button_bindings', 'gg_info_font', 'gg-console-memos'])
    claim(classifyKey(k).cls === 'CARRY', `${k} is CARRY and travels`);

  // An unlisted key must travel. Not carrying something is a silent gap found
  // weeks later; carrying something extra is a setting to fix.
  claim(classifyKey('gg-something-invented-next-month').cls === 'CARRY',
    'an unknown key defaults to CARRY — nothing goes missing quietly');

  const c = classifyStore({ 'gg-test-history': '1', 'gg-ai-console-frame': '2', 'gg_info_font': '3' });
  claim(c.MERGE.length === 1 && c.LOCAL.length === 1 && c.CARRY.length === 1,
    'classifyStore buckets a mixed store correctly');

  // The prefs blob holds authored preferences AND device-tuned knobs together.
  const prefs = JSON.stringify({ theme: 'dark', perf: { renderScale: 0.6, substeps: 3 }, name: 'Captain' });
  const sp = splitPrefs(prefs);
  const back = JSON.parse(sp.portable);
  claim(sp.stripped.includes('renderScale') && sp.stripped.includes('substeps'),
    'splitPrefs strips device-tuned knobs by name');
  claim(back.theme === 'dark' && back.name === 'Captain',
    'splitPrefs keeps everything the person actually chose');
  claim(back.perf && back.perf.renderScale === undefined,
    'a stripped knob is gone, not zeroed — absent reads as AUTO');
  claim(splitPrefs('not json at all').portable === 'not json at all',
    'unparseable prefs pass through untouched rather than being destroyed');
  claim(DEVICE_KNOBS.includes('renderScale'), 'renderScale is named as device-tuned');
}

for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n  ${ok.length} PASS \u00b7 ${bad.length} FAIL\n`);
process.exit(bad.length ? 1 : 0);
