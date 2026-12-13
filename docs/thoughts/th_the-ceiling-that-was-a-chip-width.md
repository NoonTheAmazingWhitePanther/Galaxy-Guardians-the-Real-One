# The ceiling that was a chip width

For three artifacts the fps-piano could divide a frame into at most eight
parts. Asked why, I would have given a confident answer about the temporal
model — about factor pairs, about exact fill, about how a beat divides. The
file even had a comment explaining it, and the comment was true. It was just
not the reason.

The reason was this line:

```js
const w = Math.max(16, (span - CHIP_GAP * (n - 1)) / n);
```

The strip was one row. Every chip added made every chip thinner. At eight
divisions plus two order chips the row was full, so the list stopped at eight,
and then the list *being* eight became a thing the code explained.

Nothing else stopped. `RenderPulse` takes any integer. `rebuildTemporal`
allocates `Uint8Array(slots × div)`, and 60 × 256 is fifteen kilobytes.
`applyPatternToPulse` votes `on > 0` over whatever range it is handed. The
whole machine downstream of that chip strip was already general. One `<div>`'s
worth of arithmetic in the widest sense of the word had been mistaken for a
law about time.

---

What makes this worth writing down is not the bug. It is that **the code had
grown a justification for it.** The comment above `SUB_DIVS` argued for why
the list was the list. It talked about divisibility, which is real. It did not
mention chip width, which is what actually chose the numbers. Somebody — me,
across sessions — had reverse-engineered a rationale for a constant whose
origin was a layout accident, and the rationale was good enough to survive
being read several times.

This is the failure mode that measurement rules exist for, arriving in a
costume they do not fit. `ru_01` says the device proves cost. It does not say
anything about a limit that was never measured at all, that came from nowhere,
and that acquired a story on the way. There was no wrong number here. There
was a number with no provenance and a paragraph attached.

The tell was available and I did not read it. **The header had already solved
this exact problem.** `knobBlockH` exists because twenty-two screen rates
could not sit on one line, and its comment says so plainly: the header is no
longer a fixed height, the strip wraps, every reader asks for the height
rather than importing a number. That solution was in the same file, forty
lines below `SUB_DIVS`, and the chip strip went on dividing by count.

A pattern solved once in a file is not solved in that file. It is solved in
one place in that file, and the next place will look like a different problem
because it has a different name. Here one was called `knobGrid` and the other
was called `simGeom`, and that was enough.

---

The correction was small: wrap the strip, derive the head. At one row the
arithmetic reproduces the old constants exactly — 26 + 20 + 2 = 48, 48 + 20 +
4 = 72 — which is the sign that nothing was traded, only generalised.

But the ladder that came out the other side is honest in a way the old one was
not. It stops at 256 because Noon chose 256. Not because anything computes
that, not because the strip runs out, not because the model has an opinion.
When somebody asks next year why it stops there, the answer is in the file
and it is a decision, not a story.

**A constant should be able to say where it came from.** The ones that cannot
will eventually tell you something else.
