// → de_ai-console.md#file
// @role: THE AI CONSOLE — command in, the POCO runs it, ONE COPYABLE BLOCK out. It exists because a collaborator working from a zip can only INFER, and inference has cost this project whole sessions

import { shell } from './ai/ai_shell.js';
import { say } from './ai/ai_say.js';
import { help } from './ai/ai_help.js';
import { ops } from './ai/ai_ops.js';
import { clip } from './ai/ai_clip.js';
import { flow } from './ai/ai_flow.js';
import { tree } from './ai/ai_tree.js';
import { stats } from './ai/ai_stats.js';
import { curve } from './ai/ai_curve.js';
import { stamp } from './ai/ai_stamp.js';
import { world } from './ai/ai_world.js';
import { gui } from './ai/ai_gui.js';
import { fidelity } from './ai/ai_fidelity.js';
import { share } from './ai/ai_share.js';
import { templates } from './ai/ai_templates.js';
import { history } from './ai/ai_history.js';
import { todo } from './ai/ai_todo.js';
import { frame } from './ai/ai_frame.js';
import { profile } from './ai/ai_profile.js';
import { mask } from './ai/ai_mask.js';
import { power } from './ai/ai_power.js';
import { ink } from './ai/ai_ink.js';
import { man } from './ai/ai_man.js';
import { prime } from './ai/ai_prime.js';
import { hello } from './ai/ai_hello.js';
import { grow } from './ai/ai_grow.js';
import { learn } from './ai/ai_learn.js';
import { bytes } from './ai/ai_bytes.js';
import { pianos } from './ai/ai_pianos.js';
import { measure } from './ai/ai_measure.js';
import { touch } from './ai/ai_touch.js';
import { split } from './ai/ai_split.js';

import { carry } from './ai/ai_carry.js';
import { CARRY_PANEL } from './ai/carry/cy_panel.js';
import { CARRY_IMPORT } from './ai/carry/cy_import.js';
import { CARRY_POST } from './ai/carry/cy_post.js';

// → de_ai-console.md#parts
const PARTS = [shell, say, help, ops, tree, flow, clip, stats, curve, stamp, world, gui, fidelity, share, templates, history, todo, frame, profile, mask, power, ink, man, prime, hello, grow, learn, bytes, pianos, measure, touch, split, carry, CARRY_PANEL, CARRY_IMPORT, CARRY_POST];

const _seen = new Set();
for (const part of PARTS) {
  for (const k of Object.keys(part)) {
    if (_seen.has(k)) throw new Error(`AiConsole: '${k}' defined in two parts`);
    _seen.add(k);
  }
}

// → de_ai-console.md#asm
const _asm = {};
for (const part of PARTS) Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
export const AiConsole = _asm;

export default AiConsole;
