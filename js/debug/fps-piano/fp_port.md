# fp_port

## File

Hands a Piano section a canvas it does not own. Same contract as
`WorkWheel.claim` and `PanelPort.claim`: `claim(canvas, cssW, cssH, sectionId)`,
`render()`, `release()`.

The Piano window draws **one tab at a time**. That is the whole argument for
this file — three clocks side by side is a reading available nowhere else in the
app, and it cannot be had from the window no matter how it is arranged.

## Sections

Five: `piano:board`, `piano:header`, `piano:physics`, `piano:input`,
`piano:texture`. Each declares `minW` / `minH`.

**Below its minimum a section says so rather than shrinking.** A board drawn at
a third of its cell size is not a small board, it is a wrong one — the key grid
stops being legible before it stops being drawable, and a reader that lies about
its own geometry is worse than a reader that refuses.

## Two couplings cut before any of this could work

`docMetrics()` read `PS.win.w`. It now takes a width, defaulted, so the windowed
path is byte-identical. `metricsForWidth(cssW, cssH)` touches **no** `PS` field
at all — no `ensureWindow`, no `resetWindow`, no scroll clamp. A section
rendering into a cell must not move the window the user left open.

`drawReader` read `PS.tab`. It now takes a tab id. Without this every section
would have drawn whichever tab the window last showed, and five sections would
have been five copies of one reading.

## Hosts

A `Map` keyed by canvas, not a single host. `WorkWheel` keeps one host because
seeing two wheels **is** the finding; sections are the opposite case — the whole
point is several at once.

Detached canvases are dropped on render. A section that throws is released and
named, because a silent section and an absent one look identical in a cell.

## What it does not do

**The settable sections are not built** — rate ladder, AUTO latch, alpha strip.
They need the port to take a pointer and hit-test against a rectangle the Piano
does not own. Half a control is worse than none.

## Standing fault

`gm_tick` builds a **new** canvas element on every render, so the claim-time
no-op guard here never fires. Same class as the earlier billboardCanvas finding.
That is a materializer question and is not fixed here.
