// → km_systems.md#file
// @role: the long-form manuals for the engines — QueOps, physics pacing, FutureCache, the panel surface, the Paster and the Work Wheel
export const SYSTEMS = {

  // → km_systems.md#systems
  queOpsBudget: {
    what:  'Milliseconds per frame QueOps may spend draining its deferred-work queue.',
    power: 'The wallet — how much backlog clears each frame before the rest is told to wait.',
    low:   'Stingy: QueOps sips a crumb per frame. Frames stay silky; the queue grows a tail.',
    high:  'Generous: it gulps the backlog fast — lovely until it crowds the frame and hitches.',
    auto:  'Auto: handed exactly the pulse\u2019s leftover ms each frame — spends only what\u2019s free.',
  },
  queOpsDelay: {
    what:  'The stagger horizon — how long a deferred op waits before it\u2019s allowed to run.',
    power: 'Spreads bursty work across frames instead of dogpiling it into one.',
    low:   '0: no patience. Everything wants to run NOW; one big burst spikes one frame.',
    high:  '5ms: zen. Work trickles out calmly — but a long tail can build up behind it.',
    auto:  'Auto: the wait flexes to whatever this frame\u2019s budget can actually absorb.',
  },
  queOpsDeferredThreshold: {
    what:  'How many deferred ops may pile up before the panel flags a backlog warning.',
    power: 'The smoke alarm for \u201cQueOps is falling behind\u201d \u2014 a warning line, never a cap.',
    low:   'Twitchy: warns at the first hint of a queue. Good for hunting spikes.',
    high:  'Chill: only screams when the backlog is genuinely enormous.',
  },
  queOpsSkippedThreshold: {
    what:  'How many ops may be skipped (dropped for the frame) before the panel warns.',
    power: 'The alarm for \u201cwork is getting thrown away\u201d \u2014 a warning line, not a limiter.',
    low:   'Jumpy: warns the moment anything is skipped at all.',
    high:  'Patient: stays quiet until skipping gets heavy.',
  },

  physicsTimeScale: {
    what:  'A multiplier on the sim\u2019s banking rate \u2014 bullet-time to fast-forward, on top of the base speed.',
    power: 'Warps how fast the whole world evolves in real time, without touching the frame rate.',
    low:   '0.25\u00d7: slow-mo. Physics crawls \u2014 study a collision unfold frame by frame.',
    high:  '4\u00d7: fast-forward. The sim races ahead; orbits whip around.',
    auto:  'Auto (1\u00d7): real time \u2014 the world evolves at its honest pace.',
  },
  physicsSubsteps: {
    what:  'How many sub-steps the physics solver splits each tick into.',
    power: 'The truth dial \u2014 more sub-steps make collisions and springs resolve tighter, for more cost.',
    low:   'Few (4): fast and loose. Fast bodies can tunnel through each other; springs get bouncy.',
    high:  'Many (16): rock-solid contacts and stable springs \u2014 the priciest honesty.',
    auto:  'Auto: the governor climbs the steps in chaos and drops them when calm (feedChaos).',
  },
  physicsFrameSkip: {
    what:  'How many frames to skip between physics ticks (spread Bresenham-style).',
    power: 'Trades simulation smoothness for raw frames \u2014 the world is computed less often.',
    low:   '0: physics every frame. Smoothest motion, full cost.',
    high:  'High: physics ticks rarely \u2014 cheap, but motion turns steppy and less accurate.',
    auto:  'Auto: skips only when the frame is drowning, then backs off the moment it can.',
  },
  renderFrameSkip: {
    what:  'How many frames to skip between full redraws.',
    power: 'Trades visual smoothness for headroom \u2014 the world keeps updating, it just paints less.',
    low:   '0: draw every frame. Butter.',
    high:  'High: paint only now and then \u2014 frees the GPU, but the stutter shows.',
    auto:  'Auto: drops draws only under genuine pressure.',
  },
  inputFrameSkip: {
    what:  'How many pointer-move events to skip between processing.',
    power: 'Thins the firehose of touch events \u2014 cheaper, at the cost of pointer precision.',
    low:   '0: every wiggle of your finger is read. Precise, chattier.',
    high:  'High: samples your finger coarsely \u2014 cheap, but drags feel notchy.',
    auto:  'Auto: thins only when input is flooding the frame.',
  },
  pulseHz: {
    what:  'The Render Pulse heartbeat rate \u2014 the fixed beat the whole loop marches to.',
    power: 'Sets the metronome every governor budgets against \u2014 the law of the frame.',
    low:   'Low (30): a slower, roomier beat \u2014 more ms per frame, fewer beats per second.',
    high:  'High (120): a fast beat for high-refresh screens \u2014 a tighter budget each frame.',
    auto:  'Auto: matches the display\u2019s real refresh, measured by ScreenGov.',
  },

  cacheEnabled: {
    what:  'Whether the FutureCache pre-simulates and banks upcoming steps at all.',
    power: 'The master switch on precognition \u2014 off means every future is computed the instant it\u2019s needed.',
    low:   'Off: no banking. Honest and simple, but no free frames to spend later.',
    high:  'On: the engine works ahead in spare ms and replays the result \u2014 the whole point.',
    auto:  'Auto: the governor may stand the cache down when the frame can\u2019t spare the ms.',
  },
  cacheVaultSize: {
    what:  'How many pre-computed future snapshots the vault holds at once.',
    power: 'The depth of memory \u2014 how far ahead the banked future is allowed to stretch.',
    low:   'Shallow: a few steps banked. Cheap memory, but the buffer runs dry sooner.',
    high:  'Deep: a long runway of futures ready to replay \u2014 smoother, hungrier on RAM.',
  },
  cacheSnapshotInterval: {
    what:  'Snapshot the working set every N ghost-steps rather than every one.',
    power: 'Trades snapshot precision for cache speed \u2014 how often the future is pinned to memory.',
    low:   '1: snapshot every step. Exact rewind points, most work.',
    high:  'High: snapshot sparsely \u2014 cheaper, but replays land on coarser rungs.',
  },

  trailEnabled: {
    what:  'Whether bodies draw motion trails behind them.',
    power: 'The comet-tail switch \u2014 the difference between reading orbits and reading dots.',
    low:   'Off: bare bodies, no history. Cheapest, but motion is harder to read.',
    high:  'On: every body streaks its path \u2014 orbits become legible arcs.',
  },

  panelGridSize: {
    what:  'The snap-grid spacing (px) panels align to when dragged.',
    power: 'The invisible graph paper \u2014 how tightly panels click into place.',
    low:   'Small: fine grid, near-free placement \u2014 pixel-fussy.',
    high:  'Large: chunky grid, panels snap into tidy rows \u2014 fast to arrange, less precise.',
  },
  'PanelPages.on': {
    what:  'Whether the panel surface is a swipeable BOOK of category pages.',
    power: 'Turns 23 always-live panels into one page of ~4 \u2014 you pay for the page you\u2019re on, not the book.',
    low:   'Off: every panel laid out and fed at once \u2014 the old, heavier flat table.',
    high:  'On: only the current page lives; swipe to turn. The cheap way to carry them all.',
  },
  'PanelPages.index': {
    what:  'Which page of the panel book is currently open.',
    power: 'The bookmark \u2014 RENDERING \u00b7 PHYSICS \u00b7 INPUT \u00b7 UPDATES \u00b7 CYCLES \u00b7 CONFIG \u00b7 PANELS.',
  },
  'PanelPages.wrap': {
    what:  'Whether swiping past the last page loops back to the first.',
    power: 'Makes the book a carousel instead of a shelf with two ends.',
    low:   'Off: the ends are walls \u2014 swipe stops at first and last.',
    high:  'On: past the end is the beginning \u2014 endless thumb-flick.',
  },
  'PanelTrail.on': {
    what:  'Composite every panel onto one surface for a single draw call.',
    power: 'Collapses ~44 blits + 22 layouts a frame into one \u2014 text-only updates on the refresh clock.',
    low:   'Off: each panel draws itself every frame (the honest, heavier way).',
    high:  'On: one trail, one draw \u2014 panels only re-stamp on a drag, change, or move.',
  },

  'Paster.mode': {
    what:  'How the reveal conveyor admits things into existence.',
    power: 'Sets the rhythm of appearance \u2014 nothing is born in one blocking lump.',
    low:   'STAGED: one birth every stepMs, each measured. Calm and legible.',
    high:  'FRAMED: one birth per rendered frame \u2014 faster reveal, still one-at-a-time.',
  },
  'Paster.bootMode': {
    what:  'How construction is spread across time at boot.',
    power: 'Decides whether the first paint waits on everything, or trickles in cost-free.',
    low:   'INSTANT: one synchronous lump (the old way, kept for A/B).',
    high:  'FRAMED: one build per frame \u2014 22 panels \u2248 22 frames \u2248 0.4s, no stall.',
  },
  'Paster.stepMs': {
    what:  'In STAGED mode, the milliseconds between admissions.',
    power: 'The pace of the conveyor \u2014 how much breathing room each birth gets.',
    low:   'Short: births come quick \u2014 fast reveal, tighter frames.',
    high:  'Long: births come slow \u2014 every one gets a clean, uncontested frame to be measured in.',
  },
  'Paster.settleMs': {
    what:  'Milliseconds the Paster holds still after each birth before scoring it.',
    power: 'The quiet window where the true frame cost of a birth is measured, not guessed.',
    low:   'Short: quick scores \u2014 but noise from the last birth can bleed in.',
    high:  'Long: the frame fully settles first \u2014 slower, but the cost ledger is honest.',
  },
  'Paster.measure': {
    what:  'Whether the Paster keeps its per-birth frame-cost ledger at all.',
    power: 'The difference between loading blind and loading with a receipt for every ms.',
    low:   'Off: just load. No ledger, no insight.',
    high:  'On: every birth is weighed on the real device \u2014 free knowledge from the act of loading.',
  },
  'Paster.doStep':   { what: 'Admit exactly ONE pending birth, right now.',        power: 'Tap to hand-crank the conveyor one notch \u2014 watch a single thing come into existence.' },
  'Paster.doRush':   { what: 'Admit every remaining birth immediately.',            power: 'Tap to empty the conveyor at once \u2014 skip the staging, take the frame hit knowingly.' },
  'Paster.doLedger': { what: 'Print the per-birth cost ledger to the console.',      power: 'Tap to dump the receipt \u2014 what each birth actually cost this device, in ms.' },
  'Paster.doRepaste':{ what: 'Tear everything down and paste existence again.',       power: 'Tap for a clean re-run of the whole conveyor \u2014 the honest way to re-measure a boot.' },
  'Paster.wasm':     { what: 'Reserved: WASM births join the tail of the conveyor.',  power: 'A placeholder switch \u2014 the conveyor is ready for compiled births when they land.' },
  'Paster.workers':  { what: 'Reserved: Worker births join the tail of the conveyor.',power: 'A placeholder switch \u2014 the conveyor is ready to spin threads when they land.' },

  'WorkWheel.rgvOn': {
    what:  'Whether the wheel measures a steady frame rate and offers to adopt it.',
    power: 'Turns the two-wheel honesty meter into an actual rate recommendation.',
    low:   'Off: the wheel still spins as a truth-witness, but never suggests a number.',
    high:  'On: catch a rate held clean long enough and the wheel offers it up.',
  },
  'WorkWheel.holdSec': {
    what:  'How many seconds a rate must stay constant before it counts.',
    power: 'The patience of the judge \u2014 a lucky steady flicker won\u2019t fool it.',
    low:   'Short: quick to trust a rate \u2014 responsive, but easier to spook.',
    high:  'Long: only a genuinely sustained rate earns the offer \u2014 slow, sure.',
  },
  'WorkWheel.spread': {
    what:  'Max (p90\u2212median)/median jitter still called \u201cconstant.\u201d',
    power: 'The wobble tolerance \u2014 how much frame-time jitter you\u2019ll forgive before it\u2019s \u201cnot steady.\u201d',
    low:   'Tight: only a near-perfect metronome passes.',
    high:  'Loose: forgives a jittery rate as \u201csteady enough\u201d \u2014 easier to satisfy, less strict.',
  },
  'WorkWheel.doAdopt': { what: 'Adopt the rate the wheel is currently offering.', power: 'Tap to take the wheel\u2019s word for it \u2014 lock the loop to the rate it measured steady.' },
  'WorkWheel.on': {
    what:  'Whether the two-wheel honesty marker is drawn at all.',
    power: 'The witness on/off \u2014 one wheel means clean frames, two means a hitch you can SEE.',
    low:   'Off: no wheel. Fewer pixels, but you lose the live truth-teller.',
    high:  'On: the wheel rides the screen \u2014 splits the instant a frame is late.',
  },
  'WorkWheel.size': {
    what:  'The wheel\u2019s drawn diameter, in CSS px.',
    power: 'How loud the witness is \u2014 bigger wheel, easier to catch a split at a glance.',
    low:   'Small: a discreet dot in the corner.',
    high:  'Big: an unmissable dial \u2014 every stutter is obvious.',
  },
  'WorkWheel.resyncSec': {
    what:  'Seconds of drift the wheel forgives before snapping back into sync.',
    power: 'Chooses whether the wheel is a grudge-keeper or forgives old sins.',
    low:   '0: DEBT mode \u2014 never forgives. Every dropped frame is remembered forever.',
    high:  '>0: FORGIVE window \u2014 old drift is wiped after N seconds so you watch the NOW, not history.',
  },
  'WorkWheel.doSync': { what: 'Resync both wheels to this exact instant.', power: 'Tap to zero the witness \u2014 start judging cleanliness fresh from right now.' },

};
