# sh_tray.js

## file

The share tray. One producer for the armed payload, and a slot per KIND so a byte map and a history
export can be armed at once instead of overwriting each other in silence. Part of `share`.

## why

SIX WRITERS, ONE SLOT, NO COMPLAINT. `_armed` was assigned directly by `cmd_share`, `_armAfterPlan`,
`_shareTap`, `ai_profile`, `ai_history` and `by_map`. Every one clobbered whatever was there and none
of them said so.

**The worst path was automatic.** `_tplRun` ends with `share brief`, which calls `_armAfterPlan`,
which overwrites the slot. So the sequence a person would actually type — arm the byte map, run the
queue, tap the button — sent the brief and dropped the map, and the button looked identical either
way.

`ru_08`, one producer per value. `_arm(kind, part)` is now the only writer.

## tray

Keyed by KIND, so a second arming of the same kind replaces (correct: there is one current history
export) while a different kind coexists (correct: a map and a history export are both owed).

Four kinds: `run` (share / auto after a queue), `history`, `prefs`, `bytemap`.

## arm

The only writer. Everything that used to assign `_armed` calls this. When a second kind arrives it is
NAMED, not silent — the old behaviour destroyed the other payload here, and the only way anyone
learns it no longer does is if it is said.

## drop

Called on a completed send and on a cancel. Dropping the sent kind and re-arming the next is what
makes "arm three, send three" one tap each instead of three re-typed commands.

## pick

ONE ITEM IS NOT A CHOICE. The picker only appears at two or more, because a confirmation sheet in
front of the single obvious payload is the kind of friction that makes a person stop exporting.

The button reads `→ CLAUDE · 3` when three are armed. A lit button that says nothing about how many
payloads are behind it is exactly how the old single slot hid its own overwrites.

**EYE-class.** Four rows in a dock scrim on the POCO is unmeasured.
