# km_master.js

## file

The GENERATED MASTERS. One master knob per section of TWO OR MORE manuals, none for a section of one,
and one Master Volume over all of them. A master is a knob whose value IS the gain over its group.

## why

The ruling, built. A manual is a knob. Every manual sits under a section. A section of two or more
gets a MASTER knob generated over it — it does not exist in `gv_knobs.js` and is made here, the way
the old panels made theirs. It holds the whole group in ratio: move it and every member rises or
falls together, past the declared range if that is where the multiplier lands. Master Volume sits over
the group masters and moves them the same way.

**A section of one gets no master.** "If there is only one then it becomes its own master — there is
no need for two." That is not only tidiness, it is `ru_08`: a master over a single knob is a SECOND
control writing one value, and the pair drift the first time anything sets one without the other.
Five sections are in this state — CYCLE, EXPORT CONFIG, PANEL GRID, RENDER PULSE, SURFACE — and each
is marked `selfMaster` so the page can say so instead of drawing a dead second dial.

**Why the masters are not added to the knob table.** The tempting build registers each generated
master as a real `ManualOverrides` entry, which buys undo, persistence and panel binding for free. It
also breaks the archive: `knobFingerprint()` hashes the ORDERED KEY NAMES of `KnobList` and carries
the count, so adding 22 masters moves both and `by_codec` REFUSES every K1 and D1 ever emitted before
today — correctly, loudly, and for a change that has nothing to do with the knobs those strings
describe. The byte map would be invalidated the day after it was first exported.

So masters live in their own namespace, `@g:` and `@master`, outside the knob table. They are knobs
to this page and to `Gain`; they are not rows in the encoded catalogue, and the fingerprint does not
move.

Their value IS the gain. A master does not shadow its members and does not follow them: it reads
`Gain.gain(id)` and writes `Gain.set(id, v)`, and `Gain` never writes a member's value
(`gv_gain.md#why`). That is what makes the whole thing reversible.

## knobmasters

`_sections` is the built grouping. `_lastLoad` records what the last `load()` restored and dropped, so
the page can report it — a section whose gain silently failed to load looks exactly like a section
nobody had touched.

## build

ONE PRODUCER OF THE GROUPING. Called with the catalogue rows the page already has; this file does not
re-harvest panels and must never be allowed to, or the master page and the panels can disagree about
which knob is in which section.

Counts today: 25 sections, 20 mastered, 5 solo, plus UNSURFACED and the root — **22 generated
masters**.

## root

MASTER VOLUME IS CONNECTED TO THE GROUP MASTERS, NOT TO THE KNOBS. `Gain` folds the tree into a flat
per-knob multiplier, so wiring the root to every knob directly would produce the same numbers TODAY
and the wrong ones the moment a knob sits in two groups — it would take the root twice, once through
each group and once directly. A solo knob IS its own master, so it is registered as a direct root
member; leaving it out moved twenty sections and quietly skipped five knobs.

## taper

UNITY SITS AT THE MIDDLE OF THE SWEEP, NOT AT A QUARTER OF IT. A master runs `0..4` with neutral at 1,
so a linear rotary would put unity a quarter turn in and give three quarters of the thumb travel to
boost and one quarter to everything below unity. A desk does not do that, and the reason is not taste:
cut and boost are equally used, so they get equal travel.

Two straight segments, not a curve. A log taper reads better on paper and is impossible to land
exactly on 1 with a thumb — and 1 is the only value on this control that has to be exact, because it
is the one that means "unchanged".

## ls

ONE ADDRESS, `ru_11` — `gg-knob-gains`. A stored gain is persisted user data: it is what the person
set the desk to, so W.PREFS applies and it must survive a refresh. Renaming this key orphans every
saved desk with no error and every gate green.

Persistence lives here and not in `gv_gain.js`. Gain is a value; saving it is a policy. Core is not
made to depend on a storage decision it has no opinion about, and a headless run of `gv_gain` needs no
localStorage shim.

**The group id is itself an address.** `@g:CACHE` is derived from a PANEL TITLE, so renaming a panel
silently orphans that section's saved gain. That is a real hole and it is named rather than papered
over: a load that finds a key with no matching section DROPS it and counts it, so the count is visible
instead of the gain quietly not applying.

## save

Called after every master move. Neutral gains are not written — the file that stores twenty-two
`1.00`s is a file that says nothing and grows anyway.

## load

Called by `build()`, AFTER the groups are defined. A gain set on a group that does not exist yet is a
gain that folds into nothing and is then overwritten by the next save. Returns what it dropped.

## label

A master at neutral says NOTHING, on purpose. `×1.00` on twenty-two dials is twenty-two pieces of ink
saying nothing happened, and it buries the one that is off neutral.
