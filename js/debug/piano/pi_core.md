# pi_core.js — the Piano arithmetic

`ru_08` in one file. Beat fit, even divisors and bucket shares, owned once.
Every Piano is a consumer. Nothing is imported here.

## file
No imports on purpose. The extracted `_beatFit` read `ScreenGov.hz` directly;
an instrument that reaches into the governor can be moved by the governor, and
the governor infers Hz from the deltas this arithmetic is handed. `inferredHz`
is an argument now. It also means every function runs under Node with no DOM,
which is the only reason a gate can mutation-test it.

## beat-tol
`2.0` ms. A period is off-beat when it misses its nearest multiple by more.

## beatfit
`beatFit(periods, inferredHz = 0)` → `{ fits, win, inferred, n }`

The largest beat that still fits. Any beat divides everything a larger beat
divides, so best-fit alone always elects the fastest candidate and is worthless.
Among candidates whose outliers stay under 5%, take the lowest Hz.

**Empty in, null out.** The extracted version divided by `periods.length` with
no guard: an empty ring produced a table of NaN means and elected a winner from
it. A Piano that has not run is the normal state at boot and must not be able to
name a panel. Found by reading, never observed.

## evenrates
`evenRates(hz)` → whole divisors from 5 up. Arithmetic, not measurement. 90/60
is 1.5, which is why 60fps on 90Hz glass was never reachable.

## bucket
`bucket(values, keyFn)` → Map. Generic because the key is the caller's: the FPS
Piano buckets intervals by beat multiple, the Physics Piano buckets integers
that have no beat to divide by.

## topshares
`topShares(buckets, n, top = 3)` → `x1:63% x2:37%`

One bucket is a rate actually held. Two is alternation, which averages right and
stutters on the thumb. That distinction is why shares are printed instead of a
mean.
