// → nt_consts.md#file
// @role: every named number, the siege model, the four shout tables and _pick. All named, none magic — kept in one place so that stays true
const ORBIT_MULT     = 4.2;     // → nt_consts.md#orbit-mult
const ORBIT_WOBBLE   = 0.18;    // → nt_consts.md#orbit-wobble
const SPEED_HUNT     = 0.00042; // → nt_consts.md#speed-hunt
const SPEED_RAGE     = 0.00105; // → nt_consts.md#speed-rage
const TITAN_R        = 46;      // → nt_consts.md#titan-r
const MAX_SHOTS      = 12;      // → nt_consts.md#max-shots
const SHOT_R         = 5;
const SHOT_SPEED     = 3.1;
const SHOT_LIFE_MS   = 9000;
const FIRE_EVERY_MS  = 1400;
const RAGE_EVERY_MS  = 900;
const FENCE_MULT     = 14;      // → nt_consts.md#fence-mult
const SHOUT_MS       = 2600;
const HP_MAX         = 100;
const RAGE_AT        = 3;       // → nt_consts.md#rage-at

// → nt_consts.md#armor-vrel
const ARMOR_VREL     = 6.0;
const ENERGY_PER_HP  = 400;     // → nt_consts.md#energy-per-hp
const RESTITUTION    = 0.55;    // → nt_consts.md#restitution
const HIT_COOLDOWN_MS= 260;     // → nt_consts.md#hit-cooldown-ms
const MAX_IMPACTS    = 6;       // → nt_consts.md#max-impacts
const IMPACT_MS      = 1500;

const SHOUTS_HURT = [
  'YOU THREW A WORLD AT ME.',
  'THAT WAS MY ORBIT.',
  'AGAIN. DO IT AGAIN. I DARE YOU.'
];
const SHOUTS_DYING = [
  'THE SUN WAS NEVER MINE.',
  'I ONLY EVER ORBITED IT. LIKE YOU.'
];

const SHOUTS_PROVOKED = [
  'WHO ALLOWED YOU TO TOUCH MY SUN?',
  'THAT STAR HAS A NAME. IT IS MINE.',
  'HANDS OFF THE FURNACE.'
];
const SHOUTS_RAGE = [
  'IT IS MY SUN. NOT YOUR SUN.',
  'YOU WERE WARNED ONCE. THAT WAS GENEROUS.',
  'I WILL UNMAKE EVERY ROCK YOU LOVE.'
];

function _pick(a) { return a[(Math.random() * a.length) | 0]; }

export {
  ORBIT_MULT, ORBIT_WOBBLE, SPEED_HUNT, SPEED_RAGE, TITAN_R, MAX_SHOTS, SHOT_R,
  SHOT_SPEED, SHOT_LIFE_MS, FIRE_EVERY_MS, RAGE_EVERY_MS, FENCE_MULT, SHOUT_MS,
  HP_MAX, RAGE_AT,
  ARMOR_VREL, ENERGY_PER_HP, RESTITUTION, HIT_COOLDOWN_MS, MAX_IMPACTS, IMPACT_MS,
  SHOUTS_HURT, SHOUTS_DYING, SHOUTS_PROVOKED, SHOUTS_RAGE, _pick,
};
