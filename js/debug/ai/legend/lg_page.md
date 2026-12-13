# lg_page.js

## file

The Legend content model. Fast/Normal/Full text per verb, derived from `VERBS` and `AI_EXAMPLES`,
never hand-authored. No DOM — the pure half, gated headlessly.

## why

"Explain everything, including all" is a request for a second producer, and this file refuses to be
one. The tempting build hand-writes a paragraph of prose per verb — a second description of what a
verb does, alongside `VERBS`' own `desc`. `ru_08`: two producers of one fact agree on the day they are
written and disagree the first time either is edited without the other. `cmd_help` already renders
`VERBS` directly; a hand-written Legend would drift from it within a session and nobody would notice,
because nothing compares them.

So every word on the Legend page comes from data that already exists: `VERBS` (name, key, use, desc)
and `AI_EXAMPLES` (verb, line, does). Add a verb to `VERBS` and it appears on the Legend next time the
page opens. This is the rule that was asked for — "append the explanation if something was entered" —
implemented as a structural fact rather than a checklist item a future session could forget. A
checklist can be skipped. A derivation cannot.

## the three levels

FAST is the bare command shape. NORMAL adds what it does — exactly what `cmd_help` already prints per
verb, same two fields, so the console's terse form and the Legend's full-screen form can never say
different things about one verb. FULL adds every worked example `AI_EXAMPLES` carries for that verb.

A verb with no examples is not an error — FULL simply equals NORMAL for it, reported by the gate as a
coverage NOTE, not a FAIL.

## gate

`scripts/check-legend.mjs` — proven on synthetic input (including a deliberate prefix collision,
`run`/`runall`, to catch a substring-match bug) and on the real 66-verb console. 14 PASS, 0 FAIL,
mutation-tested.
