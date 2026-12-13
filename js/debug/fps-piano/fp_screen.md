# fp_screen

## File

The virtual refresh rate. Reads and writes the `screenTargetFps` knob so the
Piano can present as though the display ran at any rate between 15 and 240 Hz.

## The knob was never declared

`ScreenGov.targetFps` has always been written as
`ManualOverrides.get('screenTargetFps', this._hz)`, and `ScreenGov.label` has
always been able to print `MANUAL`. But `screenTargetFps` was **not a key in
`gv_knobs.js`**.

`ManualOverrides.get` returns the fallback unless `this[key]?.isManual`, and
`ManualOverrides.set` opens with `if (this[key] !== undefined)`. With the key
absent, `set` was a silent no-op and `isManual` was permanently false. The
virtual refresh rate could not be set, could not be read back, and reported
`AUTO` forever.

The knob is now declared alongside `pulseHz` and passes a set-then-get
round-trip: `set(30)` then `ScreenGov.targetFps === 30`.

## Real against virtual

`realHz()` is what the display actually does — `ScreenGov.hz`, measured from
frame deltas. `screenRate()` is what the Piano should present as, which is the
manual value when one is set and the real rate otherwise.

The header prints which of the two is in play. `60 Hz REAL` means AUTO;
`30 Hz VIRTUAL` means a manual override is live.

## Slider mapping

`hzToT` and `tToHz` map linearly across the 15…240 range. The knob chips are
snap points inside the same range, not a separate scale, so tapping `48` and
dragging the slider to 48 produce the identical state.

## AUTO

`toggleAuto()` latches. Leaving AUTO seeds the manual value from the real rate
so the first thing you see is the truth, and only then do you move it.

## panelhz

The panel is not clamped to the ladder.

`realHz` used to return `clampHz(ScreenGov.hz)`, so a 480Hz, 720Hz or 1300Hz
panel was reported as **240** — the ladder's top mistaken for a fact about glass.

The ladder is a set of shortcuts we chose. The panel is whatever arrived. They
are not the same kind of number and only one of them may cap the other.

`sliderTop()` returns whichever is higher, ladder or panel, so a faster-than-240
screen is drivable by hand with no constant to edit, while 240 stays a real,
reachable, capped target on a 240Hz screen.

## clamphz

Uncapped is a finite number, and that is deliberate.

`Infinity` was the obvious sentinel and it is disqualified: `co_prefs-store`
persists hand-set knobs through `JSON.stringify`, which turns `Infinity` into
`null`. The next boot reads null, `effectiveHz` resolves to
`Math.min(panel, null)` = **0**, and every rate in the app is poisoned —
silently, permanently, surviving restarts. That is the fault THE ONE WAY exists
to prevent.

A plain integer also survives structured clone **and** JSON alike, which is what
a worker or wasm boundary will need (ru_04). `Infinity` survives one and not the
other.

## setscreenhz

No panel clamp.

This was `Math.min(realHz(), clampHz(v))`, so the Piano could not ask for a rate
above the panel `ScreenGov` had detected. That made the interesting keys
unpressable: asking for **more** than the glass can give is how you find out
whether the ceiling is the glass, the shell, or us.

Worse, it was a hard refusal built on a soft guess — `realHz` comes from an
inference over frame deltas, and that inference reported 60 in Android WebView
and 90 in Chrome on the same glass.

The cost of removing it is paid in `fp_header`: the knob can now hold 120 while
the panel delivers 90, so the readout must say **both** numbers whenever they
differ. A virtual rate reported alone would be the instrument lying quietly.

## uncapped

AUTO and UNCAPPED are not the same state, which is the whole reason `∞` exists.

**AUTO** means the knob is machine-writable, and a tuner holding that lever can
*lower* the target beneath the panel — `ai_prime` refuses entire runs when it
finds that.

**UNCAPPED** is manual and pinned above every panel, so `effectiveHz` always
resolves to the glass and nothing may throttle it.

## slider

The slider cannot reach UNCAPPED.

It is a mode, not a rate, so a drag must never land on it. `tToHz` tops out at
the panel-following ceiling and the sentinel is only ever set by its own key.
`hzToT` pins uncapped to the far end so the handle has somewhere honest to sit
while that mode is on.
