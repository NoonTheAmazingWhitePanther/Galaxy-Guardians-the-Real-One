# SuperHorsePirate 1.001 — the post channel and the portability audit

*written 2026-08-06 · GG443 continued · the session that gave the vault a road*

---

## 1 · `carry post` — one URL instead of five taps

The far end of the carry channel is a reader that can **fetch a URL**. So the
problem was never *get the file into Chrome* — it was *get the file onto a
URL*, which is a far smaller problem than the one the previous artifact solved.

```
carry post              gzip, upload, one link, 1h
carry post secret       sealed — the host cannot read it
carry post vault        the whole store
carry post host catbox  switch host (declared knob, not a constant)
```

### The 30-second request, and why it became something better

Noon asked for auto-erase in 30 seconds. **It does not exist** — litterbox
accepts 1h/12h/24h/72h and nothing shorter, and no comparable free host offers
seconds. But a short timer was the wrong lever twice over:

1. **A 30-second window is a race the user loses.** Upload, switch apps, find
   the chat, paste — already past 30s on a phone at 13fps. A window that closes
   before the human arrives protects the data by destroying the errand.
2. **A timer protects nothing while it is open.** For those seconds the host
   holds readable plaintext, and so does every log between here and there.

**The answer is AES-GCM with the key in the URL fragment.** A fragment is
stripped by the browser before the request leaves, by spec — so the host
receives ciphertext and stores ciphertext. The expiry stops being the
protection and becomes tidiness. *One hour of unreadable bytes beats thirty
seconds of readable ones,* and it is long enough to finish the errand.

### Compression, measured rather than estimated

```
transcript-shaped   790 kB → 62 kB    12.6×
vault-shaped         37 kB →  6 kB     6.7×
base64 on the wire → 84 kB
```

`CompressionStream('gzip')` is native — no Wasm, no worker, no library. **The
1,358 kB export becomes roughly 110 kB.** If the shell lacks it the payload
goes raw and *says so*; an unstated fallback is how 1.3 MB quietly becomes
normal.

### A requested expiry is never silently rounded

`carry post 30s` refuses and names what the host actually offers. Rounding it
up to 72h would be the difference between a tool and a trap.

---

## 2 · THE PORTABILITY AUDIT — better news than expected, plus one real risk

Noon's plan is to run one profile across several screens and see whether it
survives any resolution. So: **is anything here actually resolution-dependent?**

**Mostly no.**

- **GUI layouts are grid cells** (`cols × rows`, `_cellKey(c,r)`), not pixels. A
  layout describes an *arrangement*, not a position. `ge_io.js` already warns
  on import when a layout authored on a taller screen carries rows this frame
  has no room for.
- **The console frame stores `fx/fy` as viewport fractions** of its own centre,
  and `_frameApply` clamps on read so a saved value can never orphan the panel.

Neither was built for portability. Both survive it anyway, because *describe
the arrangement, not the pixels* is the same discipline that makes a renderer
work across LOD tiers. **Worth knowing before the test rather than after.**

### The actual risk is CAPABILITY, not resolution

And it is dangerous precisely because it restores silently and looks correct:

- a POCO's tuned `renderScale` on a desktop **wastes the desktop** — everything
  works, everything is just soft, nobody notices
- a desktop's settings on the POCO can put it **under its floor**
- **benchmark history overwritten rather than merged destroys the corpus**, and
  the corpus is the one thing here that cannot be regenerated

### Three classes, and why not two

| | travels | overwrites |
|---|---|---|
| **CARRY** — layouts, bindings, fonts, memos. Authored by the person. | yes | yes |
| **MERGE** — history, benchmarks, the corpus. Recorded by the device. | yes | **never** |
| **LOCAL** — frame size, session clock, dismissed warnings, tuned knobs. | no | — |

Two classes would force the corpus into one of the wrong ones: as CARRY it gets
destroyed on every restore, as LOCAL it never crosses and the whole point of
carrying a vault to a real browser is lost.

**An unlisted key defaults to CARRY, on purpose.** Not carrying something is a
silent gap found weeks later; carrying something extra is a setting to fix.

The landing panel now asks **SAME DEVICE** or **OTHER DEVICE** before writing
anything, and reports the three counts first.

---

## GATES

```
check-post   27 PASS · 0 FAIL   x5   (new)
check-carry 241 PASS · 0 FAIL   x5   (+17 portability claims)
check-the-check 541 · check-red 48 · check-lane-adapt 35
check-animops 28 · check-auto-m1 20   all x30
check-free-names-ast 414 files · 0 free names
check-dropped-imports 173 · check-boot-graph 6/6
```

`check-free-names-ast` caught `CompressionStream` and `FormData` on the first
run of the new code. They are real globals and were added to the allowlist —
but **the `typeof` guard in `cy_post.js` stays**, because on an old WebView
that global genuinely might be missing, and the allowlist silences the gate,
not the risk.

## NOT COVERED, STATED PLAINLY

- **The upload has never run.** No live host has been called from this code.
  CORS behaviour is documented by others, not observed by us.
- **No vault has ever crossed between two machines.** Everything in the
  portability audit is reasoning from source, not observation.
- **Nothing in era 2 has touched hardware.** Still.

`P.2` is the test that settles the second one, and it is one afternoon:
`carry post vault secret` on the POCO, land it in Chrome with OTHER DEVICE,
reload, look.
