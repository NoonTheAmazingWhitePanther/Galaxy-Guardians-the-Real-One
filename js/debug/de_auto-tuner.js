// → de_auto-tuner.md#file
// @role: THE AUTOMATIC — the Governor gone live. Cooldown, baseline, switch ONE knob, settle, trial, verdict; kept only if it wins by a margin, otherwise put back exactly as it was

import { STATE } from './auto-tuner/at_state.js';
import { TRIAL } from './auto-tuner/at_trial.js';
import { WEIRD } from './auto-tuner/at_weird.js';
import { STEP } from './auto-tuner/at_step.js';
import { RESET } from './auto-tuner/at_reset.js';

const PARTS = [['STATE', STATE], ['TRIAL', TRIAL], ['WEIRD', WEIRD], ['STEP', STEP], ['RESET', RESET]];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[AutoTuner] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const AutoTuner = _asm;

AutoTuner._loop = (t) => AutoTuner._step(t);

if (typeof window !== 'undefined') window.AutoTuner = AutoTuner;

export default AutoTuner;
