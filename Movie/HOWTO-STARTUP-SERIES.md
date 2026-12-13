# HOW TO BUILD THE SERIES OUT OF A REAL REPOSITORY

*A Silicon-Valley-style show where the technical plot is not invented.*

## THE FORMAT

**One session = one episode.** The repository already has the season structure
written into it and nobody wrote it on purpose:

- `docs/summaries/` — 34 session summaries. **These are the episode outlines.**
- `docs/thoughts/` — 25 essays, each one about a mistake. **These are the
  third acts.** A thought file is written when something believed turned out
  to be false, which is exactly where an episode should land.
- `docs/todo/` — the open questions. **These are the cliffhangers.**
- `ZIPSTAMP.txt` — every release states plainly what is still unmeasured.
  **That is the "previously on" and the "next week" in one file.**

## WHY THIS BEATS INVENTING IT

Because the real failures are funnier and stranger than written ones, and an
audience can smell the difference.

No writers' room would pitch *the hero ships a feature four times that cannot
be switched on, and the test passes every time because it checks the default
value, which is the one property a broken knob and a working knob share.* It
is too specific. It is too dumb. It actually happened.

No writers' room would pitch *every measurement he ever exported was correct
and permanently unreachable, and he found out twenty minutes after passing a
law that required them.* That is a season finale and it is in the changelog.

## THE EPISODE ENGINE

Every good session in this repo has the same four beats. Use them.

1. **A NUMBER APPEARS.** Something is measured. It looks clear.
2. **THE NUMBER IS BELIEVED.** Work is built on it. Sometimes for weeks.
3. **THE NUMBER IS WRONG.** And the reason is never the obvious one — it is
   the x-axis moving, or the device being warm, or the check sharing the bug.
4. **A LAW IS WRITTEN.** Short, blunt, permanent. *Index by particles, never
   by bodies. The check must not share the bug. A green run is not a result.*

The laws are the tagline of each episode. They are already written, in caps,
in `rules.md`, by someone who had just been burned.

## THE ANTAGONIST IS A FLOOR

Not a rival startup. Not a VC. **32 milliseconds that do not move.**

Add more work — it stays. Remove all the physics — it stays. Optimise for four
sessions — it stays. It is paid every frame, forever, on every device, and for
most of the season nobody is even looking at it because they are all staring at
gravity, which is the loud one.

That is a better villain than a person and it has the advantage of being true.

## THE SEASON ONE ARC, AS IT ACTUALLY HAPPENED

- **Pilot** — *"What can you do?"* A stick figure with two dots for eyes.
- **Mid-season** — planets on rails become planets that attract. The engine is
  born. Everything is fast because nothing is measured.
- **The turn** — the measurement console is rebuilt and four previous
  discoveries evaporate. **The show stops being about speed and starts being
  about honesty.** This is the pivot and it is the whole reason the story works.
- **The finale** — the exports. Everything ever recorded, trapped. The fix is a
  clipboard and five taps, and the rule underneath it is the thesis of the
  entire series: *on a channel that is the only channel, a confident lie is
  worse than a blunt failure.*

## CASTING NOTE

Whoever plays the captain must be genuinely funny and must never once play the
engineering for laughs. **The bit is the man. The work is not the bit.**

## THE LAST SHOT OF EVERY EPISODE

A cracked phone. Thirteen frames per second. Still running.
