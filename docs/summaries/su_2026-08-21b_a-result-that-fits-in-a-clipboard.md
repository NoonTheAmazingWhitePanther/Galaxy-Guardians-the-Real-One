# A result that fits in a clipboard

**SYANIN 1.003 → 1.004 · ordinal 41003 → 41004 · 2026-08-21**

`hello knobs` and `grow idle` ran on the POCO. Nine artifacts of device debt,
closed. And the figures did not come back.

## The report was an adjective

"Worked out fine" is not a measurement, and this project is built on the rule
that a device figure is the only authority. The failure was not carelessness —
the full `grow` report is hundreds of lines, a phone clipboard mangles it, and
pasting it costs tokens nobody wants to spend. **The format was the problem.**

`bytes` — three strings, radix-36, checksummed.

`K1` is what is set. **Sparse on purpose:** only knobs where `isManual` is true,
because a knob at its default is not a decision anybody made and 182 defaults
would bury the six that were. An empty `K1` is a real answer — it says the
machine is at code defaults, which is exactly what `hello knobs` exists to
establish before any other number is believed.

`T1` is when each tracked test last ran. **NEVER RUN is carried as a 0, not as an
omission.** An omitted test reads identically to a list nobody wrote, and that is
precisely how `hello knobs` sat at the top of the device list for nine artifacts
without its absence ever being visible.

`D1` is what moved. A knob *released* to default gets its own mark rather than
reading as a change to zero — a reset is a different event from a value.

## An index is an address, and this is where it bites hardest

Encoding a knob by its catalogue position is small and fast and wrong. Add one
knob anywhere but the end and every index after it shifts. Every string emitted
before that day then decodes to **the wrong knobs** — not to an error, to
plausible numbers attached to the wrong names, which is the worst failure a
measurement record can have.

Every string carries a four-character fingerprint of the ordered key names plus
the count. A decoder whose catalogue disagrees **refuses**, naming both numbers
so the reader knows the archive is not corrupt, it is from a different build.

Proven: identical catalogue → identical fingerprint; one knob inserted mid-list →
`n` and `fp` both differ. A refusal costs a re-run. A silent mis-decode costs the
trust in every number in the archive.

## The gate caught the verb it was written to catch

`bytes` shipped without an example and `check-examples` failed the build. Written
last night for exactly this, fired on the first new verb after it.

## Ruled, not built

The five faces — Console, **Master**, Panels, GUI Editor, Statistics.

**Modes are currently booleans, not a list.** Inserting Master at position 2 means
making them an ordered enumeration, and the moment they are ordered the order is
an address. Anything persisting "which face was I on" by index shifts silently
when a face is inserted. **Persist the id.** Ruled before the enum is written.

`PAGES` is safe to reorder — panels declare `config.page` by id and `pageOf()`
resolves by id, so array position is not load-bearing there. Verified.

**Pow is the dangerous one** in the scale strip. `x^N` on a range crossing 1
inverts direction; on a range crossing 0 it gives NaN or a complex root. The
clamp does not save it — a NaN clamps to a bound and looks deliberate. Pow needs
a domain guard named separately from the clamp.

## Owed

`_bytesMark()` is not yet called by `hello`, `grow`, `prime`, `floor` or `clip`.
Until those five call sites are wired, `T1` reports every tracked test as NEVER
RUN — correctly, and uselessly.
