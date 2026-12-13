# ai_pianos.js — the `pianos` verb

Reads four clocks in one block.

## file
**It does not exist to print four rates.** Each rate alone is nearly useless —
the FPS Piano read 86.4fps at a 5Hz request for a whole artifact and was not
lying; it was reading the callback clock. What found that was a second clock
disagreeing.

The question is independence:

- **draw** quantises onto the panel beat. It must.
- **sim** must not. The accumulator is ours.
- **input** must not. The digitiser is the one clock we do not schedule.
- **texture** reports a capability, not a rate.

**A coupling is a finding, not a failure.** Two independent rates that both
divide 90 evenly look identical to two that are tied. The verb prints the
evidence and refuses to rule: move the draw knob and re-read — a rate that
follows is coupled.

`panel` comes from the **draw clock**, measured. ScreenGov's inference is
printed beside it as a disagreement to notice, never as the authority.

**It measures nothing itself.** Every figure is read out of a ring that was
being filled whether the verb ran or not. No sweep, no knob write, no freeze —
running it cannot change what it reports, which is the property `rates` cannot
have and the reason both exist.

Silent until the end, like `rates`: one console report costs ~160ms in the frame
that draws it.

`pianos reset` clears sim, pointer and texture rings. **It does not touch the
draw ring** — `V.reset()` clears the four frame bands that `bands`, `rates` and
the FPS Piano all read, and wiping another instrument's window from here would
be a silent theft.
