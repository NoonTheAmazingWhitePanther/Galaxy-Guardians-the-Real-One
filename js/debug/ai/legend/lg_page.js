// → lg_page.md#file
// @role: THE LEGEND CONTENT MODEL — Fast/Normal/Full text per verb, DERIVED from VERBS and EX, never hand-authored. No DOM. The pure half, gated headlessly

/* → lg_page.md#why
 * "EXPLAIN EVERYTHING, INCLUDING ALL" IS A REQUEST FOR A SECOND PRODUCER, AND
 * THIS FILE REFUSES TO BE ONE.
 *
 * The tempting build hand-writes a paragraph of prose per verb. That is a
 * second description of what a verb does, alongside VERBS' own `desc` — and
 * ru_08 says two producers of one fact agree on the day they are written and
 * disagree the first time either one is edited without the other. `cmd_help`
 * already renders `VERBS` directly; a hand-written Legend would drift from it
 * within a session and nobody would notice, because nothing compares them.
 *
 * So every word on the Legend page comes from data that already exists:
 *
 *   VERBS   name, key, use, desc         — js/debug/ai/ai_util.js
 *   EX      verb, line, does             — js/debug/ai/learn/ma_ai-examples.js
 *
 * Add a verb to VERBS and it appears on the Legend next time the page opens.
 * Nothing to remember, nothing to keep in sync — THIS IS THE RULE THE PERSON
 * ASKED FOR ("append the explanation if something was entered"), implemented
 * as a structural fact rather than a checklist item a future session could
 * forget. A checklist can be skipped. A derivation cannot.
 *
 * ═══ THE THREE LEVELS ══════════════════════════════════════════════════════
 *
 *   FAST    the bare command shape. What you'd want mid-task, glanced at.
 *   NORMAL  + what it does. Exactly what cmd_help already prints per verb —
 *           same two fields, so the console's terse form and the Legend's
 *           full-screen form can never say different things about one verb.
 *   FULL    + every worked example EX carries for that verb, if any.
 *
 * A verb with no EX rows is not an error — FULL simply equals NORMAL for it.
 * Reported by the gate as a coverage NOTE, not a FAIL: examples are worth
 * having but their absence does not make the description wrong, only thinner.
 */

export const LEVELS = ['fast', 'normal', 'hardcore'];

/* → lg_page.md#ondemand
 * THE THREE-TIER LAW, STATED BEFORE ANY TIER BEYOND FAST IS WRITTEN.
 *
 * The docs zip is not guaranteed present wherever this runs. It may be
 * uploaded to a session, or not; the client the app actually runs on has no
 * concept of it at all. So NOTHING this file — or anything Legend shows —
 * needs can depend on the docs member existing. Confirmed by inspection: this
 * folder imports only VERBS, AI_EXAMPLES and VERSION, all resident in the
 * work member already, all things the console already loads to function.
 * Legend could not go silent from a missing docs zip if it tried.
 *
 * FAST costs nothing beyond what already exists. `entry.fast` below is
 * `v.use` and nothing else — no file, no import, no token beyond a string
 * VERBS already carries at boot. There will never be a `wiki/fast.js`.
 *
 * NORMAL COSTS NOTHING BEYOND WHAT ALREADY EXISTS EITHER. `entry.normal` is
 * `use + desc`, both VERBS fields the console already holds at boot — no file
 * for Normal either, ever.
 *
 * "HARDCORE UNIVERSITY" IS NOT BUILT YET FOR MOST VERBS, AND WHEN A VERB GETS
 * ONE IT WILL NOT LIVE HERE. Each deep-dive lives under a new
 * `js/debug/ai/legend/wiki/` folder — one module per verb or closely related
 * group — dynamically `import()`ed the FIRST TIME a person actually selects
 * the hardcore tier, never statically imported by this file, this barrel, or
 * anything on the boot path. A person who only ever reads Fast or Normal pays
 * nothing for content they never open — not in boot tokens, not in a fetch,
 * not in a bundle byte.
 *
 * AND ITS CONTENT WILL BE COPIED IN, NOT REFERENCED OUT. Whatever prose
 * Hardcore University ends up carrying has to be copied INTO that work-member
 * file at the time it is written — never a live pointer back to a docs/*.md
 * file that may not exist wherever this next runs. This is the same law the
 * knowledge bundle already lives by (check-knowledge.md): a hand-carried copy
 * is honest; a reference to something that might not be there is not.
 */

/** One entry, all three levels, for one verb.
 * `deepDive` is an optional {verb -> string} map — the ON-DEMAND content, see
 * lg_page.md#ondemand. Absent for a verb, HARDCORE falls back to the same
 * text NORMAL already carries plus examples, exactly what FULL used to be:
 * a verb with no deep-dive written yet is not an error, it is a verb waiting
 * its turn (tp_render.md#eye-never-zero's own pacing law, applied here too —
 * hardcore content grows a few verbs at a time, honestly, or not at all). */
function entryFor(v, examples, deepDive) {
  const own = examples.filter((e) => e.verb === v.name);
  const withExamples = `${v.use}\n${v.desc}` +
    (own.length ? '\n\n' + own.map((e) => `  ${e.line}\n    \u2192 ${e.does}`).join('\n') : '');
  const dive = deepDive && deepDive[v.name];
  return {
    id: v.name,
    key: v.key,
    heading: v.name.toUpperCase(),
    fast: v.use,
    normal: `${v.use}\n${v.desc}`,
    hardcore: dive ? `${withExamples}\n\n${dive}` : withExamples,
    hasDeepDive: !!dive,
    exampleCount: own.length,
  };
}

/* → lg_page.md#build
 * ONE FUNCTION, TAKING ITS SOURCES AS ARGUMENTS RATHER THAN IMPORTING THEM.
 * A gate can hand this synthetic VERBS/EX and prove the shape without loading
 * the real 60-plus-verb console; the live view hands it the real ones. Same
 * function either way — one producer of the DERIVATION, whatever produces the
 * inputs.
 *
 * `deepDive` DEFAULTS TO ABSENT, ON PURPOSE. buildLegend must produce a
 * complete, correct Fast and Normal set with ZERO knowledge that hardcore
 * content exists at all — a caller (or a gate) that never passes a third
 * argument gets exactly what it got before hardcore existed. This is the
 * mechanical proof of lg_page.md#ondemand's promise: nothing about Fast or
 * Normal changes shape depending on whether hardcore has been loaded. */
export function buildLegend(verbs, examples, deepDive) {
  const entries = verbs.map((v) => entryFor(v, examples, deepDive));
  return {
    entries,
    // A verb whose desc is empty would render a blank Legend section — worth
    // flagging by name rather than silently shipping empty prose under a
    // heading.
    empty: entries.filter((e) => !e.normal.split('\n').slice(1).join('').trim()).map((e) => e.id),
    // How much of the book has a deep-dive yet — the honest "still growing"
    // count, the same shape TRACKED/NEVER-RUN already reports for tests.
    deepDiveCount: entries.filter((e) => e.hasDeepDive).length,
  };
}

export default buildLegend;
