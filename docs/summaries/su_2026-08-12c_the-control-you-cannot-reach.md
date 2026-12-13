# The control you cannot reach with an attribute
*1.015 → 1.016 · ordinal 21016 · 2026-08-12*

The boot film shipped in 1.015 and the POCO showed a black-and-white
circle-triangle over it for about a second before the art appeared. One
device-observed defect, closed the same day. **This is the first 1.01x
session opened by something a screen did rather than something Node said.**

---

## What it was

The WebKit **start-playback button** — a native control the shell paints over
a video element it has not begun playing. It is not markup and it is not in
the DOM. `controls` was never set; removing an attribute that was never there
cannot help, and no `z-index` sits above a shadow-root control. The only door
is the pseudo-element.

## What changed

Three things, because one would have been a guess.

**1 · Hide the control.** `::-webkit-media-controls-start-playback-button` and
four siblings, `display: none !important`. Listed five ways because the pseudo
is named differently across shells and one nobody implements costs nothing.

**2 · Earn the entrance.** The film now starts at `opacity: 0` and fades in
only when the element fires `playing` with `currentTime > 0` — the `gg-live`
class. **Not a timer.** A timer is a guess about decode time on a device whose
decode time is exactly the thing nobody has measured, and a guess that runs
short shows precisely what it was added to hide.

**3 · A poster, and a floor under refusal.** The `poster` is a 43-byte inline
GIF: one pixel of `#04070c`, the veil's own black. It fills the frame during
decode so there is no placeholder for a shell to decorate in the first place.
And the `play()` rejection path now **removes the video** rather than leaving
a dead element for the shell to draw furniture on — autoplay refused gives you
the plain 1.014 veil, which is a known-good state and not a broken one.

## The gate that failed for the wrong reason

`check-free-names-ast` came back red once — `ERR_MODULE_NOT_FOUND`, because
`node_modules` had been stripped from the tree for the 1.015 zip. `acorn` was
absent, not a free name. Reinstalled, re-run, 455/0/0.

Written down because **a gate that fails for the wrong reason is the most
expensive kind of green-adjacent event there is.** It looks like a finding, it
gets recorded as one, and the session after next spends an hour on it. The run
count in `ru_01` guards against a lucky pass; nothing guards against an
unlucky fail, and the only defence is reading the output instead of the exit
code.

## Files

| file | change |
|---|---|
| `css/buttons/13_button-feedback.css` | media-control pseudos hidden; `#gg-veil-film` opacity 0; `.gg-live` |
| `styles.css` | regenerated — 24 parts, 36,961 bytes |
| `css/_baseline.sha256` | bumped to `fba0e157bb9e`, intended |
| `index.html` | `poster`, `disableremoteplayback`, `playing`/`timeupdate` → `gg-live`, remove-on-refusal |

## Gates

`check-free-names-ast` 455/0/0 · `check-boot-graph` 6/6 · `check-bake` 19 PASS
/ 0 FAIL · `check-anchors` 70/70 broken 0 · `check-css-identity` 9 PASS / 0
FAIL — **three consecutive clean runs**, after the dependency was restored.

## What is NOT measured

- **Whether the fix works.** The defect was seen on the POCO; the correction
  has been seen only in Node and in reasoning. It goes back to the device.
- Which of the three parts did the work. If the button is gone, the honest
  statement is that three things were changed at once — this is not an
  isolated result and must not be quoted as one.
- Boot film decode cost: still UNKNOWN.
- The landscape crop: still open.

## Owed

Unchanged from 1.015. The dense-board guard is still the first ruling: below
~2px per sub-slot, one block per key with the count printed, one hit target.
Until it exists the top of the ×256 ladder is a trap with a chip on it.
