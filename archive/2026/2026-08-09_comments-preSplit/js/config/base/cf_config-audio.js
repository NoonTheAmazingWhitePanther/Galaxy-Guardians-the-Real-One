// @role: FACTORY DEFAULTS, audio — master/sfx/music volume and the two sfx switches. Data only, no behaviour
// js/config/base/cf_config-audio.js
// FACTORY DEFAULTS - audio. One of five Base files merged by cf_config-index.js.
//
// Data only. No imports, no functions, no behaviour: the file cannot fail at
// runtime because there is nothing here to run. That is why it has no guards -
// the failsafe lives one level up, in the loader's SAFE_FALLBACK merge.
//
// Volumes are 0..1 multipliers. The two SFX_ flags are switches, not levels.
//
// NOT USER TUNING. A value changed here changes what a fresh install starts
// with. What the person actually hears is the profile system, which reads
// these once and then owns its own copy.
export default {
    VOL_MASTER: 0.5,
    VOL_SFX: 0.7,
    VOL_MUSIC: 0.3,
    SFX_COLLISION: true,
    SFX_AMBIENT: true
};