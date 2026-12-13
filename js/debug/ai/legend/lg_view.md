# lg_view.js

## file

The Legend view. Full-screen wiki over `lg_page`'s derived content — real DOM text, a table of
contents of jump-links, a sticky current-context heading, and a Fast/Normal/Full toggle.

## why

A page, not a dialog. It mounts full-screen OVER the shell's own body — the transcript and input keep
existing underneath, untouched, so closing the Legend returns to exactly where the session was.
"Operate the wiki from inside the app, not close the screen" is why this is an overlay and not a route
swap.

Real DOM text: every heading, body block and example is a normal element with normal text content — no
canvas, nothing that defeats browser text selection. That is what makes it touchable like a normal
textbox without this file doing anything special to earn it — the default behaviour of a `<div>`.

The level is one global switch, not per-entry. Fast/Normal/Full describes a person's focus right now,
not a property of any one verb. Persisted under `gg-legend-level` so the choice survives a close/reopen
(`ru_11` — named once, never renamed).

## render

Rebuilt on every level change, not toggled with CSS. The three levels differ in how much TEXT exists,
not just how it looks — a CSS show/hide would still ship the Full text into the DOM at Fast density,
copyable exactly like the visible text. Select-all on FAST returns FAST, never a hidden FULL bleeding
through.

## toc

The legend of the Legend — a table of contents whose rows are real touchable jump-links, each
scrolling the body to its own heading. "Legend" in the PDF sense: a key printed once at the top that
tells you what follows and lets you jump straight to it.

## sticky

The current-context heading. Whichever section last crossed the top of the viewport is mirrored into
the sticky bar, the same job a PDF reader's running header does. `IntersectionObserver` rather than a
scroll listener — it does not fire every pixel, so it costs nothing on a frame this window shares with
nothing else running (`ru_01`).

## bug found before shipping

The "on" state for the level toggle referenced `--win-accent-strong`, a token `01b_window.css` does not
declare. The CSS fallback would have silently degraded it to look identical to "off" — the toggle would
render with no visible selection and nothing would throw to say so. Found by reading the real token
list rather than trusting the fallback; fixed to `--win-accent-ink`.
