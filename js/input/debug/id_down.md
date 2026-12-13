# id_down — router

## File

`js/input/debug/id_down.js` is the order of the chain and nothing else. The
stages live in `js/input/debug/down/`.

The export is unchanged: an object with exactly three keys — `handleDown`,
`_marqueeClear` and `_openResizeBlobs`. This matters more than usual, because
`in_debug.js` assembles `InDebug` from four parts and **throws** if any two
parts define the same key. Adding a key here is a boot failure, not a merge
conflict.

## handleDown

One ordered chain. First hit wins, everything after it is never consulted.

    guard          nothing enabled, no panels          → false
    workWheel      above all panels                    → claim
    globalMaster   above all panels                    → claimHard
    ── convert to panel space via _toPanel ──
    selection      icons, scale grip, drag band        → block / claimHard
    ── for each visible panel ──
      extras       selection panel's own controls      → consume / drag
      resizeGrip   36px corner square                  → claimHard
      panelMaster  minimized slider and knob           → consume / claimHard
      ── panel.hitTest; no hit means next panel ──
      chrome       title-bar verbs                     → consume
      controls     six control types                   → claimHard
      body         title bar drags, rest scrolls       → claimHard
    ── no panel took it ──
    marquee        arm the hold timer                  → claim / false

## Down

The order is the design. Three properties hold and must keep holding:

**Overlays outrank panels.** The wheel and the global master are drawn over
everything, so they are tested before any panel exists to the chain.

**Grips outrank contents.** Within a panel the resize grip and the master slider
are tested before `hitTest`, because both are drawn on top of the panel's own
controls and a shared pixel must resolve to the thing on top.

**A decline is not a claim.** `controlsStage` returning false lets the press
continue. A control that refuses a press must not swallow it.

## What changed

The method was 374 lines. It is now 30, and no stage exceeds 82.

Two things were duplicated in the original and are now single: the twenty-line
panel-drag setup, which appeared byte for byte in the selection branch and in
the panel body, and the capture idiom, which appeared twelve times in four
different combinations that no comment distinguished. Those combinations are now
four named helpers in `dn_claim.md`.

`_toPanel` was called twice with identical arguments — once before the panel
loop and once again inside the marquee branch. It is pure, so it is now called
once.

Nothing else moved. The stage order, the claim combination at every branch, and
every field written on the way through are the same as before.
