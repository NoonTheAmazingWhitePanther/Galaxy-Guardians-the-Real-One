# The second core is not a faster one

*Written 1.014, after a session spent entirely on fill.*

The question was whether web workers would make the simulation feel fluid. The
honest answer is that a worker buys asynchrony, not smoothness, and in this
engine that distinction decides the whole thing.

## What a worker moves, and what it does not

A worker moves JavaScript compute off the main thread. It does not move
rasterization. Canvas 2D draws on the thread that owns the canvas, and an
OffscreenCanvas in a worker moves the *call site*, not the fill — the same
pixels are still filled by the same GPU-less compositor on the same phone.

Everything built this session targets fill. The clip, the regions, the cull,
the fill rate: all of it exists because fill is the POCO's known floor. If the
frame is fill-bound, a worker changes nothing at all. You spend a second core
to arrive at the same number, and you spend the battery to get there.

That is the shape of the trap. A worker is the most visible optimisation
available — you can watch it in a profiler, you can point at two threads — and
visibility is not the same as saving. This repository has a rule about numbers
that were not measured, and "workers are faster" is exactly such a number.

## Where it could actually land

Physics is the honest candidate, and the architecture is unusually ready for
it. `StateCache` and `TweenRenderer` already decouple physics time from render
time. `FutureCache` already computes ahead and packs each tick into typed
arrays with a declared stride. `fc_shadow.js` already runs ahead on spare frame
budget and never touches the live tick.

That packing is the only worker-shaped thing in the repository. `state.bodies`
is a live object graph of particles and springs; structured-cloning it every
frame would cost more than the tick it replaced. The typed-array path is the
one that could cross a thread boundary without paying for the privilege — which
means the worker question is really a question about how much of the engine
already speaks in typed arrays, and the answer today is: the future cache, and
not much else.

## Three costs that do not appear in a profiler

**Transfer.** Genuine sharing needs `SharedArrayBuffer`, which needs
cross-origin isolation headers. On a plain static host or inside a WebView
shell those headers are often not available, and `ui_webview-warn.js` exists
because this project already knows what a trapped shell takes away. Without
isolation the fallback is transferables, which work, but only for the paths
that are already typed arrays.

**Latency.** A postMessage round trip is a frame minimum. Worker results are
always at least one frame stale. This engine tolerates that better than most,
because interpolation between cached physics states is the normal path rather
than a rescue — but "tolerates" is not "free", and the tolerance is spent
before the worker has done any work.

**Energy.** A second core is more heat and more battery, not less. That is a
direct collision with `ru_02`: the rule says CPU, GPU and NPU idle unless
asked, and prefers not drawing over drawing faster. A worker is the opposite
posture — it says *use more of the machine*. Sometimes that is right. It is
never free, and on a hundred-dollar phone the thermal budget is the real
budget.

## The measurement that settles it

`de_vsync-probe.js` splits the rAF callback into lag / js / gap and names the
owner. It was built because `unmeasuredMs` is one subtraction, and a number
that blind is a shrug rather than a measurement.

If **js** dominates under real load, a worker is worth scoping, and the
future-cache shadow tick is where it goes. If **gap** dominates, the frame is
fill-bound or compositor-bound, and a worker is wasted silicon — the answer is
more of what this session built, not another thread.

The probe already exists. That is the point. The temptation is to reason about
threading from first principles, and first principles cannot tell you which
half of the frame is missing on one particular phone. Six changes are stacked
unmeasured as this is written; adding a seventh built on a guess about where
the frame goes, when an instrument can say, would be the same mistake in a more
expensive costume.

## The smaller version of the same idea

There is a cheaper move that is often mistaken for the worker one: doing less
per frame rather than doing it elsewhere. `QueOps` already spends a measured
millisecond budget. `AnimOps` advances indices and computes nothing. The
Paster loads one module at a time. Dormancy skips bodies whose futures are
known. The cull added this session skips bodies whose pixels are discarded.

Every one of those is a worker-shaped saving obtained without a second thread,
without a transfer, and without the heat. They are less impressive to describe
and they are what has actually moved the number so far.

A worker is worth having the day the probe says js is the wall. Until then it
is a second core doing the same amount of waiting.
