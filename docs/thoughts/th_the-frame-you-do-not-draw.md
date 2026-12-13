# The Frame You Do Not Draw

*On frame skipping as a schedule rather than a failure.*

---

## The premise

Every real-time system in wide use treats a skipped frame as damage. The word
for it is *dropped*. The metrics are named after the loss: frame drops, jank,
stutter, missed vsync. The tooling is built to make the number go to zero.

That framing contains an assumption nobody states out loud: **that the correct
number of frames to draw is all of them.**

The FPS Piano exists to make that assumption visible enough to argue with. It
puts sixty keys on the screen — one second of presentation — and lets you paint
which of them get drawn. Not which of them *survive*. Which of them you
*intend*. A key you leave dark is not a failure. It is a decision.

Once the decision is explicit, the interesting questions arrive immediately.

---

## Two rates, not one

The thing that makes frame skipping incoherent in most engines is that one
number is doing three jobs. "60 FPS" simultaneously means: the display refreshes
sixty times a second, the simulation advances sixty times a second, and the
renderer produces sixty images a second. Tie those together and skipping a frame
means skipping physics, which means the world slows down, which is why skipping
feels like breakage.

Separate them and the picture inverts.

- **Simulation rate** is how finely you can describe a second. In the Piano this
  goes to 960 — sixteen slots inside each key. It is cheap because it is
  arithmetic, not pixels.
- **Presentation rate** is how many images a display can accept. This is the
  virtual refresh knob, 15 to 240.
- **Draw rate** is how many images you chose to make. This is the painted
  pattern.

Draw rate is the only one of the three that costs real money, and it is the only
one the industry has no vocabulary for choosing deliberately. It is treated as
an output — whatever survived — rather than an input.

The Piano makes it an input. That is the entire idea.

---

## Fluid at fifteen

The standard objection is that low frame rates feel bad. They do — but the
badness is not a property of the rate. It is a property of the *irregularity*
and of what happens between the frames.

Two things fix it, and neither requires drawing more.

**Regularity.** A steady 15 is legible; a jittering 24-that-sometimes-19 is not.
This is why the Piano distinguishes fixed presets from unfixed ones. Fixed
presets are exact `60 / N` relationships — every second key, every fourth key —
and they produce a metronome. Unfixed presets take a rate that does not divide
sixty, like 22, and accumulate phase across the whole second so the beat closes
exactly on the second boundary rather than drifting. The eye forgives a slow
clock. It does not forgive a clock that changes speed.

**Tweening.** If the simulation is running at 240 and only 15 images are being
made, the renderer knows precisely where everything was between the images it
drew. Motion blur, interpolated transforms, and directional smear are not
approximations in this arrangement — they are the *recorded* intermediate
states, drawn once into the frame that presents them. A 15 FPS image that
carries the true path of the last 66 milliseconds reads as motion. A 15 FPS
image that carries a single instant reads as a slideshow.

This is not a new discovery. It is how film works, and has since the 1920s.
Twenty-four frames per second has never been a problem because each of those
frames integrates the light of the whole interval. Real-time graphics threw that
away in exchange for instantaneous sampling and has been buying it back with
brute frame count ever since.

**Untested here.** The Piano currently shows the schedule, not the tweening. The
interpolation claim above is the design argument for the next step, not a
measured result, and it should not be repeated as one.

---

## The power argument

A drawn frame costs GPU time, memory bandwidth, and display bandwidth. On a
phone, the compositor and the fill are frequently the largest single item — on
the POCO the fill-rate floor dominates even with nothing in the scene.

Halving the draw rate does not halve the power draw, because the simulation, the
input handling and the compositor do not halve with it. But it removes the
largest variable item, and it removes it *predictably* rather than by thermal
throttling.

That last word is the argument. Every phone already skips frames. It does it by
overheating, silently, at a moment it chooses, in a pattern the developer cannot
see and the user experiences as the game getting worse the longer they play. A
device that throttles has performed frame skipping badly and without consent.

The alternative is to skip on purpose, at a chosen cadence, with the interval
spent on making the frames you *do* draw better. The same silicon-seconds, spent
in fewer and better images. The thermal budget is the constraint either way;
only the authorship changes.

There is a second-order effect worth naming. A device that never throttles never
enters the state where its own governor starts making decisions on your behalf.
Staying inside the budget is not merely cheaper — it keeps the machine
predictable, which is what makes measurement mean anything at all.

---

## Displays that do not refresh

The refresh-synchronised model assumes a display that redraws continuously and
must be fed on schedule. A growing set of surfaces do not work that way.

**E-ink and electrophoretic paper** hold an image without power and cost energy
only at the transition. On such a display, the frame you do not draw costs
literally nothing, and the frame you do draw costs a fixed amount regardless of
how long it stays up. The optimal strategy is not "draw as often as possible" —
it is "choose the smallest set of moments that tells the story." That is a
Piano pattern. The board is already the correct interface for it: sixty keys,
paint the ones that matter.

**Reflective and low-power LCD** in wearables and instrument panels behaves
similarly enough that the same reasoning holds.

**Variable-refresh panels** — the desktop and high-end phone case — remove the
sync deadline in the other direction. If the display will accept a frame
whenever it arrives, the developer's job stops being "hit 16.6ms" and becomes
"choose an interval and hold it." That is a scheduling problem, and scheduling
problems have good solutions. Deadline problems have only luck.

In all three cases the industry's default — draw everything, as fast as
possible, forever — is not merely wasteful. It is the wrong shape.

---

## What this would look like as an industry practice

Nothing here requires new hardware. It requires four things engines mostly do
not currently expose:

1. **A draw schedule as a first-class authored object.** Not a target frame
   rate, not a cap. A pattern over a known interval, editable and inspectable.
2. **Simulation decoupled from presentation by default**, with the intermediate
   states retained rather than discarded, so a drawn frame can integrate the
   interval it represents.
3. **A vocabulary that does not call an intentional skip a failure.** As long as
   the metric is named "dropped frames," every deliberate schedule reads as a
   bug to every dashboard in the building.
4. **Honest reporting of what the display received.** The Piano's `Presented`
   figure — `min(drawn, screenHz)` — exists because the number that matters is
   not how many images you made. It is how many reached a human eye. Making
   thirty images for a display that can show fifteen is thirty images of cost
   and fifteen images of value.

The fourth is the cheapest and the most uncomfortable. Most engines cannot tell
you this number, and the reason is that asking it out loud makes the other three
unavoidable.

---

## The equity argument

There is a version of this that is only about power efficiency on flagship
devices, and that version is boring.

The interesting version is that **the same schedule runs everywhere.** A budget
phone and an expensive one differ enormously in how many frames they can draw
per second. They differ much less in how many frames a person needs to see.

If the draw schedule is authored rather than discovered, the cheap device runs
the *same* schedule as the expensive one and simply has less headroom left over.
The experience converges instead of diverging. Under the current model, the
budget device gets a degraded version of an experience designed for hardware it
does not have — and it gets it by failing at that design in real time, in front
of the user.

That is the case for the whole exercise. Not that frame skipping is a clever
optimisation. That drawing every frame was never the goal, and treating it as
one has quietly made the floor of the market worse than it needs to be.

---

## What is actually proven

Very little of the above, and the distinction matters.

Proven in this repository: the schedule can be authored, stored at up to 960
slots per second, resampled across rate changes, and pushed to the render pulse
by majority vote per key. The virtual refresh rate is now a real knob and reads
back what it is set to. The board reports drawn, deferred, unused and presented.

Not proven, and not to be claimed: any power figure, any thermal figure, any
perceptual claim about fluidity at low rates on this engine, and the tweening
argument entirely. Era 2 has not touched hardware across eight artifacts. Until
the POCO votes, this file is a design argument and nothing more.

One run is not a result. Zero runs is not even an argument.
