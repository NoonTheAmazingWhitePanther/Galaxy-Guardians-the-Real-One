# The binding was the unit of work

**SYANIN 1.002 → 1.003 · ordinal 41002 → 41003 · 2026-08-21**

Six modules bound by panels and registered by nobody, and a loop that was clean
all along.

## The panels had been blank and only the console knew

`[Governor] resolveVariable: unknown module "MemProbe"`. One warning line, and
underneath it three dead panels.

`MemProbe` exists, runs on the frame path at `mn_loop.js:42`, and puts itself on
`window`. `dr_shell.js` registered forty-nine modules and it was not one of them.
Diffing every module prefix in the 36 panel JSONs against the register block:
**`MemProbe`, `AtlasLedger`, `AnimOps`, `_PulseAdapt`, `_Red`** — and the gate,
once written, found a sixth my hand census had missed, **`_AutoM1`**. `pa_memory`,
`pa_animops` and `pa_pulse` have drawn blank in every artifact that shipped them.

**Why `check-mem-probe` passed through all of it.** It imports `co_mem-probe.js`
and asserts `MemProbe.sample` is a function. That is the *module's* question. The
panel's question is "will the registry hand me this name", and a check written
from inside the module inherits the module's blindness — it can never notice that
nobody outside was told the module exists. `ru_06` at its purest, again.

`check-panel-bindings.mjs` imports no app module on purpose. It reads the JSON a
panel reads and the `register()` calls `dr_shell` makes, and diffs two lists of
strings. **627 bound paths, 55 registered names, 4/4 mutations.** The mutation
that matters renames `_Red` to `Red` and the gate fails — `ru_11` enforced by
machine for the first time.

**I reported five and the number was six.** A hand count produced it. Take the
gate's count, not mine.

## The loop was clean and the waste was one level below it

Asked whether anything runs twice per frame: **no.** 32 frame steps, each invoked
exactly once, `isDue()` throttling every panel read. The thing everyone suspects
was not there.

The unit of work is the **binding**, not the panel. `resolveVariable` walked each
path independently, so `pa_memory`'s 18 paths into `MemProbe.debugInfo` — a getter
that allocates a fresh object — built that object 18 times per refresh and threw
17 away. **73 shared getters across 34 panels, 262 redundant invocations per full
refresh.** Twelve of those getters walk a collection to answer; `he_burning-system`
filtered `state.bodies` three separate times for three counts one pass gives.

A read scope in `gv_registry.js`, opened and closed per paint in a `finally`.
Memoises intermediate objects, never the leaf — a cached leaf would freeze a live
value mid-paint. Proven behaviourally: 3 bindings → 1 call inside the scope, 3
again after it closes, no leakage. The three-walk collapse also made the counts
mutually consistent; three separate walks could each see a different array, and a
panel reporting more critical bodies than hot ones is a bug that looks like a
physics fault and is not one.

**Zero effect on a shipping frame.** This changes what it costs to *watch* the
engine, which is `ru_01`, not what it costs to run it.

## The forwarding export that no gate could see

Piloting `gen-constants.mjs` on `js/ui/virtual`, the shim I wrote was
`export { VS_HZ } from './vs_constants.js'`. That forwards the name **out** and
does not bind it **in**. `vs_port.js` reads `VS_HZ` at four lines — every one a
`ReferenceError` at runtime. `check-imports-resolve` passed: 2257 imports, 0 FAIL,
because "does this import resolve" is not "is this identifier bound".

`check-free-names-ast` caught it. Reintroducing the bad shim to confirm: three
free names, exact lines, clean again after `import` then `export`. **The pilot
existed to find this and it found it on the first folder.** Had `--apply` run
across all 37, it would have landed in every one.

`check-constants-law.mjs` therefore does *not* duplicate that check and says so in
its header. Two gates answering one question is two places to fix and one of them
will rot.

## What the generators found by being run

`gen-wiki.mjs` on its first pass printed `\u2014` into 64 pages. Not a generator
bug — `ai_util.js` held a *literal* backslash-u, so `help` has been printing the
escape on screen in **54 places**. Fixed at the source, not unescaped in the
reader.

`check-examples.mjs` found `cmd_pianos` and `cmd_todo`: typeable, working, and
absent from the `VERBS` table, so `help` never listed them and no tutorial built
from `help` would have either. Two producers of "what commands exist", disagreeing.

**And the gate over-fired on its own first run**, flagging "one rep, then you run
it" because `run` is both a verb and an English word. `ru_06` cuts both ways — a
check that fires on the innocent gets muted, and a muted check sees nothing. It
now requires an argument-shaped token after the verb.

## Built

- **`grow`** — profiles as objective functions, not preset knob values. Archives
  via `hello`'s archiver (`ru_08`, one archiver), resets and proves it, measures a
  noise floor from three identical bursts, probes each knob, then applies the
  winners **together**. The joint leg is the point: two knobs that each buy 2ms
  alone may buy 2ms together because both removed the same work. `idle` was
  corrected from "0 planets" to a mode — `paused`, `physSpeed 0`, AnimOps still
  ticking outside the guard at `mn_loop.js:284` — and treats a slow idle as a
  finding, not a setting.
- **`learn`** — 64 verbs, 82 examples, 20 voices. The command line is
  byte-identical across every voice; the gate fails a voice that teaches a
  command. 47KB against the 451KB twenty duplicated example sets would cost.
- **`gen-wiki.mjs`** — 65 files, three levels. 128 sections marked **UNWRITTEN**,
  67% of the wiki a declared gap. Expert sections harvest the `ru_` rules cited in
  each command's own source, which cannot drift because the rule is read where it
  is obeyed. Padding those sections would tell an expert they had read everything
  there is.
- **`this_session.rules`** — modes with a declared scope of authority. A rules
  file with no declared scope is an unbounded instruction channel.

## Owed

Nothing built tonight has run on the POCO. `hello knobs` has been first on the
device list for nine artifacts. `grow idle` is now the test that says whether the
floor is broken before a night is spent climbing it.

`PrefsStore.apply()` drops unknown keys silently, counting them in `_fixed`. After
promotion, `dyn_` prefs load before their `_dynamics.js` module exists and vanish
without being named. Boot order becomes load-bearing. Ruled on before `--apply`.
