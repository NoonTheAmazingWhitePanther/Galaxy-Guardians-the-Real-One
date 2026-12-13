# CLAUDE.md — SYANIN 1.012

*Shipped in the knowledge zip, which is opened FIRST every session. Project
knowledge is retired — it did not keep pace with the chats. `check-knowledge.mjs`
holds every file in the bundle to the current stamp, because hand-carried files
go stale in silence and three of nine did so the day the rule was made.*


The only file read every session. Everything else is on demand: `docs/rules/`.

**One human, one model.** No loops, no swarms, no autonomous agents. Noon
decides; Claude builds. If that changes, this file changes first.

---

## 1 · Think before coding

Don't assume. Don't hide confusion. Surface tradeoffs.

- State assumptions. If uncertain, ask.
- Multiple readings exist → present them. Don't pick silently.
- Simpler approach exists → say so. Push back when warranted.
- Unclear → stop, name what's confusing, ask.

## 2 · Simplicity first

Minimum code that solves the problem. Nothing speculative.

- No features beyond what was asked.
- No abstraction for single-use code.
- No configurability nobody requested.
- 200 lines that could be 50 → rewrite it.

## 3 · Surgical changes

Touch only what you must. Clean up only your own mess.

- Don't improve adjacent code, comments or formatting.
- Match existing style even if you'd do it differently.
- Notice unrelated dead code → mention it, don't remove it.
- Orphans YOUR change created → remove them.

**Nothing is ever deleted. Orphans go to `archive/`.** Every changed line
traces to the request.

## 4 · Plan, then verify

For multi-step work, state it first:

```
1. [step] → verify: [check]
2. [step] → verify: [check]
```

A verify is something that can fail. "Make it work" is not a verify.

## 5 · Measure, or say UNKNOWN

Every device is different and every user looks at theirs differently, so a
number is only true for the setup it came from.

- Report the run count with any green result. One pass is not a result.
- Never state a figure that wasn't measured. **UNKNOWN is a real answer.**
- A gate that can't fail proves nothing.
- Node proves the code loads. Only the device proves what it costs.

## 6 · Idle is the default

Air pollution and battery waste are design inputs, not afterthoughts.

- CPU, GPU and NPU idle unless asked otherwise.
- Prefer not drawing over drawing faster.
- A floor is paid every frame forever; a peak is occasional. Fix floors.
- **Wasm is production-only.** Vanilla is the development wheel — it's how
  the gears stay visible. Grid and Maps are the named Wasm candidates.

## 7 · Todos are questions, not orders

Every item may already be fixed. **Verify before working it**, and say which
it was. A stale todo costs more than a missing one.

## 8 · Nothing changes itself

No automation writes settings. The robot's door is locked by default: it may
only touch manual overrides while **MAN** is ticked in the AI console, and
every write it makes is logged. Your own hand is never gated.

---

## The three zips — THE ONLY COPY

Ruled 1.004. **No GitHub, no remote, no version control.** These zips and the
chat that carries them are the entire history of this project. Google Drive is
the durable store; the chat is the transport.

Every close ships three, always:

| | | |
|---|---|---|
| **knowledge** | 9 files, ~49k tok | **opened FIRST every session** |
| **work** | the platform | opened second |
| **docs** | the sibling | only if needed |

`check-knowledge.mjs` holds every bundle file to the current stamp before the zip
is built. It exists because project knowledge was retired and the safety net went
with it: a bundle is only as current as the last close, and hand-carried files go
stale in SILENCE. Three of nine did so the day this rule was made.

**A deleted chat is a deleted backup.** There is no other copy.

## Delivery

- Mid-session: changed code only (js, json, html, css). Never a `.md`.
- **`styles.css` is generated.** Edit a part under `css/` and rebuild — `ru_10`.
- **"the zip" = the whole platform, every file, all updates applied.**
- Before zipping, in order: summary → todo → readme → thought → rules →
  regenerate `wi_code-index.md`. All `.md` written once, at that moment.
- **The generator order at close.** `bump-version` → `gen-veil` →
  `gen-constellation` → `gen-tree` → `gen-readme1st` → `gen-knowledge` →
  `gen-brain`. Brain is last because `gen-readme1st` diffs against the PREVIOUS
  artifact's shards; run brain first and the drift computes as zero, silently.
  `gen-veil` is early because it edits `index.html`, and everything after it
  counts files.
- Never present `wi_code-index.md` or other large generated docs in chat.

## On loading a zip

Say what you found before you touch anything: **the version and ordinal read
from `co_version.js`, never the filename** — then the tree, three real
priorities drawn from measurement, and every `.js` over 400 lines.

## Session modes

`this_session.rules` at repo root. Rename the chat `smode <Title>` and the mode
is recoverable at a glance. A mode sets register, focus, output shape and what
gets summarized at close. **It does not set what may be written** — that scope
is declared in the file, because a rules file with no declared scope is an
unbounded instruction channel.

Every mode writes to `docs/modes/<title>/` at close.

**State the version FIRST — and read it from `js/core/co_version.js`, not from
the zip's filename and not from `ZIPSTAMP.txt`.** At 1.020 the filename said
1.020, the stamp said 1.020, and the source of truth said serial 19. Those two
are labels; only `co_version.js` is the fact. If a sibling repo is loaded too:

    node scripts/check-constellation.mjs --repo <the other repo>

An unpaired set proves nothing about either side, so a figure quoted across a
pair that has not been checked is not a figure.

## More

`docs/rules/` — measurement, energy, archive, wasm, delivery, profiles,
repositories, bake, siblings, stylesheets. Read on demand. Never at boot.

`ru_09` is the one most often owed: intent lives in a module's `.md`
sibling, so name the sibling before reading past `@role`, and call a
missing one a finding rather than a shrug.
