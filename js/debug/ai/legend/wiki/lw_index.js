// → wiki/lw_index.md#file
// @role: THE INDEX — every Hardcore University deep-dive written so far, keyed by verb name. The ONE file lg_view.js dynamically import()s, and only on the first HARDCORE tap

/* → wiki/lw_index.md#why
 * THIS IS THE LOAD BOUNDARY THE WHOLE ON-DEMAND LAW DEPENDS ON. Nothing on
 * the boot path imports this file. lg_view.js imports it with a dynamic
 * `import()` inside the level-switch handler, the first time — and only the
 * first time — a person taps HARDCORE. Every deep-dive module this file pulls
 * in is transitively lazy for exactly that reason: importing THIS file is
 * what triggers loading THEM, and nothing triggers importing this file except
 * a person's own tap.
 *
 * check-legend.mjs proves the other half of that claim: that lg_view.js and
 * lg_page.js contain no static reference to this path at all.
 *
 * ALL 68 VERBS, AS OF THIS SESSION. touch, split, legend, bytes, clip,
 * flow, pianos, bands, rates, carry, history, template, share, frame, mx,
 * ink, man, prime, caps, profile, power, curve, sweep, fidelity, todo,
 * recipes, run, stamp, bench, knob, knobs, ab, floor, tree, coverage,
 * ledger, panels, hello, avg, smooth, buttons, help, warm, hour, version,
 * report, rest, probe, page, layout, gap, stop, intent, copy, export,
 * spawn, js, sim, residue, reset, cls, scale, stars, predict, pixels,
 * mask, learn, grow. The book is complete.
 *
 * THE LAST THREE, FINISHED RATHER THAN LEFT EXCLUDED. mask, learn and grow
 * were called "deliberately excluded" for most of this session — mask on a
 * genuine correction (see below), learn and grow because their existing
 * docs are 7-line stubs. Asked to finish them properly, all three were read
 * from raw source instead of trusted from their docs:
 *
 *   mask   ai_mask.js's own header states its reason for existing — ADAPT,
 *          M1 and RED shipped reachable only from the piano footer, a
 *          thumb-only parity gap this verb closes. RED's own conflict
 *          detector (released > 3 means it's fighting its method, not
 *          assisting one) was read in rp_red.js before writing about it.
 *
 *   learn  the OLDER sibling of Legend, arrived at the same derivation law
 *          independently — VERBS and AI_EXAMPLES, the same two sources
 *          Fast and Normal read here. gen-wiki.mjs reads the same two files
 *          this verb does, so the shipped wiki document and the console
 *          tutorial are one producer across a file boundary.
 *
 *   grow   reuses hello's archive rather than building a second one
 *          (ru_08, stated directly in the file), and refuses to start on
 *          an incomplete knob reset with the exact reasoning named: a
 *          search over someone else's leftover tuning would report that
 *          tuning as a discovery and nothing about the output would look
 *          wrong. Its own doc still says, honestly, that it has never run
 *          on the POCO — carried into this entry rather than upgraded.
 *
 * A REAL MISTAKE, NAMED RATHER THAN QUIETLY FIXED. mask was skipped for
 * most of this session on a false memory of an unrelated "noise mask" grid
 * system from an earlier project era. ai_mask.js actually controls a
 * frame-skip controller — RenderPulse/PulseAdapt/AutoM1/Red — a real,
 * different system that happened to share a short name. Caught by reading
 * the actual imports before writing a word, corrected here from the real
 * source rather than silently patched over.
 *
 * TWO BUG SWEEPS THIS SESSION, NOT ONE. The first found four sites (ab,
 * sweep x2, curve) reading a restore-value through ManualOverrides.get()
 * instead of .base(). Grounding rest's own entry found a fifth site the
 * first pass missed in a file it had ALREADY touched, which triggered a full
 * pattern search of the whole tree rather than another spot-check — that
 * found two more (hello's sweep, grow's own probe). Seven sites total, all
 * fixed, all proven individually by name in check-gain.mjs (32 PASS) so a
 * single regression is caught specifically. residue's entry is the audit
 * trail for exactly this class of leak — a machine pin that outlives the
 * measurement that set it.
 *
 * ONE DELIBERATE ABSENCE, DIFFERENT IN KIND FROM THE OTHERS. THE GAIN /
 * MASTER TREE HAS NO ENTRY HERE, AND WON'T UNTIL IT HAS A VERB. `gv_gain.js`
 * and `km_master.js` are real, gated, genuinely rich systems — but they're
 * reachable only through the knob-master PAGE, not through any Handy Bot
 * command. `knob`/`knobs` read and set ONE override each; they never touch
 * a group multiplier. Attaching gain's reasoning to either would answer a
 * question neither verb was asked. A Legend entry lives under the verb it
 * actually describes, or it doesn't exist yet — this is the one gap left
 * that isn't a missing verb, it's a missing DOOR, and no amount of
 * additional reading closes it. It closes the day gain gets a verb.
 */
import { TOUCH_DIVE }    from './lw_touch.js';
import { SPLIT_DIVE }    from './lw_split.js';
import { LEGEND_DIVE }   from './lw_legend.js';
import { BYTES_DIVE }    from './lw_bytes.js';
import { CLIP_DIVE }     from './lw_clip.js';
import { FLOW_DIVE }     from './lw_flow.js';
import { PIANOS_DIVE }   from './lw_pianos.js';
import { BANDS_DIVE }    from './lw_bands.js';
import { RATES_DIVE }    from './lw_rates.js';
import { CARRY_DIVE }    from './lw_carry.js';
import { HISTORY_DIVE }  from './lw_history.js';
import { TEMPLATE_DIVE } from './lw_template.js';
import { SHARE_DIVE }    from './lw_share.js';
import { FRAME_DIVE }    from './lw_frame.js';
import { MX_DIVE }       from './lw_mx.js';
import { INK_DIVE }      from './lw_ink.js';
import { MAN_DIVE }      from './lw_man.js';
import { PRIME_DIVE }    from './lw_prime.js';
import { CAPS_DIVE }     from './lw_caps.js';
import { PROFILE_DIVE }  from './lw_profile.js';
import { POWER_DIVE }    from './lw_power.js';
import { CURVE_DIVE }    from './lw_curve.js';
import { SWEEP_DIVE }    from './lw_sweep.js';
import { FIDELITY_DIVE } from './lw_fidelity.js';
import { TODO_DIVE }     from './lw_todo.js';
import { RECIPES_DIVE }  from './lw_recipes.js';
import { RUN_DIVE }      from './lw_run.js';
import { STAMP_DIVE }    from './lw_stamp.js';
import { BENCH_DIVE }    from './lw_bench.js';
import { KNOB_DIVE }     from './lw_knob.js';
import { KNOBS_DIVE }    from './lw_knobs.js';
import { AB_DIVE }       from './lw_ab.js';
import { FLOOR_DIVE }    from './lw_floor.js';
import { TREE_DIVE }     from './lw_tree.js';
import { COVERAGE_DIVE } from './lw_coverage.js';
import { LEDGER_DIVE }   from './lw_ledger.js';
import { PANELS_DIVE }   from './lw_panels.js';
import { HELLO_DIVE }    from './lw_hello.js';
import { AVG_DIVE }      from './lw_avg.js';
import { SMOOTH_DIVE }   from './lw_smooth.js';
import { BUTTONS_DIVE }  from './lw_buttons.js';
import { HELP_DIVE }     from './lw_help.js';
import { WARM_DIVE }     from './lw_warm.js';
import { HOUR_DIVE }     from './lw_hour.js';
import { VERSION_DIVE }  from './lw_version.js';
import { REPORT_DIVE }   from './lw_report.js';
import { REST_DIVE }     from './lw_rest.js';
import { PROBE_DIVE }    from './lw_probe.js';
import { PAGE_DIVE }     from './lw_page.js';
import { LAYOUT_DIVE }   from './lw_layout.js';
import { GAP_DIVE }      from './lw_gap.js';
import { STOP_DIVE }     from './lw_stop.js';
import { INTENT_DIVE }   from './lw_intent.js';
import { COPY_DIVE }     from './lw_copy.js';
import { EXPORT_DIVE }   from './lw_export.js';
import { SPAWN_DIVE }    from './lw_spawn.js';
import { JS_DIVE }       from './lw_js.js';
import { SIM_DIVE }      from './lw_sim.js';
import { RESIDUE_DIVE }  from './lw_residue.js';
import { RESET_DIVE }    from './lw_reset.js';
import { CLS_DIVE }      from './lw_cls.js';
import { SCALE_DIVE }    from './lw_scale.js';
import { STARS_DIVE }    from './lw_stars.js';
import { PREDICT_DIVE }  from './lw_predict.js';
import { PIXELS_DIVE }   from './lw_pixels.js';
import { MASK_DIVE }     from './lw_mask.js';
import { LEARN_DIVE }    from './lw_learn.js';
import { GROW_DIVE }     from './lw_grow.js';

export const DEEP_DIVES = {
  touch: TOUCH_DIVE,
  split: SPLIT_DIVE,
  legend: LEGEND_DIVE,
  bytes: BYTES_DIVE,
  clip: CLIP_DIVE,
  flow: FLOW_DIVE,
  pianos: PIANOS_DIVE,
  bands: BANDS_DIVE,
  rates: RATES_DIVE,
  carry: CARRY_DIVE,
  history: HISTORY_DIVE,
  template: TEMPLATE_DIVE,
  share: SHARE_DIVE,
  frame: FRAME_DIVE,
  mx: MX_DIVE,
  ink: INK_DIVE,
  man: MAN_DIVE,
  prime: PRIME_DIVE,
  caps: CAPS_DIVE,
  profile: PROFILE_DIVE,
  power: POWER_DIVE,
  curve: CURVE_DIVE,
  sweep: SWEEP_DIVE,
  fidelity: FIDELITY_DIVE,
  todo: TODO_DIVE,
  recipes: RECIPES_DIVE,
  run: RUN_DIVE,
  stamp: STAMP_DIVE,
  bench: BENCH_DIVE,
  knob: KNOB_DIVE,
  knobs: KNOBS_DIVE,
  ab: AB_DIVE,
  floor: FLOOR_DIVE,
  tree: TREE_DIVE,
  coverage: COVERAGE_DIVE,
  ledger: LEDGER_DIVE,
  panels: PANELS_DIVE,
  hello: HELLO_DIVE,
  avg: AVG_DIVE,
  smooth: SMOOTH_DIVE,
  buttons: BUTTONS_DIVE,
  help: HELP_DIVE,
  warm: WARM_DIVE,
  hour: HOUR_DIVE,
  version: VERSION_DIVE,
  report: REPORT_DIVE,
  rest: REST_DIVE,
  probe: PROBE_DIVE,
  page: PAGE_DIVE,
  layout: LAYOUT_DIVE,
  gap: GAP_DIVE,
  stop: STOP_DIVE,
  intent: INTENT_DIVE,
  copy: COPY_DIVE,
  export: EXPORT_DIVE,
  spawn: SPAWN_DIVE,
  js: JS_DIVE,
  sim: SIM_DIVE,
  residue: RESIDUE_DIVE,
  reset: RESET_DIVE,
  cls: CLS_DIVE,
  scale: SCALE_DIVE,
  stars: STARS_DIVE,
  predict: PREDICT_DIVE,
  pixels: PIXELS_DIVE,
  mask: MASK_DIVE,
  learn: LEARN_DIVE,
  grow: GROW_DIVE,
};

export default DEEP_DIVES;
