// → at_consts.md#file
// @role: its own vault key, the phase timings, the rescue thresholds, and THE WEIRD's ranges and safety law
const STORAGE_KEY = 'gg_auto_governor';    // → at_consts.md#storage-key

const COOLDOWN_MS   = 2500;   // → at_consts.md#cooldown-ms
const SETTLE_MS     = 500;    // → at_consts.md#settle-ms
const MEASURE_MS    = 800;    // → at_consts.md#measure-ms
const KEEP_MARGIN   = 0.5;    // → at_consts.md#keep-margin
const RESCUE_RATIO  = 0.7;    // → at_consts.md#rescue-ratio
const RESCUE_GAP_MS = 10000;  // → at_consts.md#rescue-gap-ms
const RESCUE_MAX    = 3;      // → at_consts.md#rescue-max

// → at_consts.md#live-exclude
const LIVE_EXCLUDE = new Set([
  'physicsTimeScale', 'physicsSubsteps',
  'cacheSnapshotInterval', 'cacheVaultSize',
  'pulseHz',
]);

const WEIRD_VARS   = 3;       // → at_consts.md#weird-vars
const WEIRD_EVERY  = 5;       // → at_consts.md#weird-every
const WEIRD_RANGES = [        // → at_consts.md#weird-ranges
  [0.5, 2],
  [0.25, 4],
  [0.1, 10],
];

export {
  STORAGE_KEY, COOLDOWN_MS, SETTLE_MS, MEASURE_MS, KEEP_MARGIN,
  RESCUE_RATIO, RESCUE_GAP_MS, RESCUE_MAX, LIVE_EXCLUDE,
  WEIRD_VARS, WEIRD_EVERY, WEIRD_RANGES,
};
