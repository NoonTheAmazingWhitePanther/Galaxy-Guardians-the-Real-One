// → ai_util.md#file
// @role: the console's shared constants and helpers, lifted verbatim. A part of AiConsole, assembled by the barrel

import { ManualOverrides, RENDER_PATHS } from '../../core/co_governor.js';
import { MsProbe } from '../../core/co_ms-probe.js';
import { BenchSchedule } from '../de_bench-schedule.js';
import { MapRule } from '../../core/maps/ma_map-rule.js';
import { KnobList } from '../../ui/maps/ma_knob-list.js';
import { KnobInfo } from '../de_knob-info.js';
import { Plan } from '../de_ai-plan.js';
import { InDroplist } from '../../input/in_droplist.js';
import { state } from '../../core/co_state.js';
import { RECIPES, RECIPE, CHIPS } from '../maps/ma_ai-recipes.js';
import { DebugRouter } from '../de_router.js';
import { Scale } from '../../core/co_scale.js';
import { EventSchedule } from '../../core/co_event-schedule.js';
import { PixelVerse } from '../../rendering/re_pixel-verse.js';

export const LS_HIST = 'gg-ai-console-history';
export const LS_GAP  = 'gg-ai-console-gap';
export const MAX_HIST = 40;
export const MAX_LINES = 400;

// → ai_util.md#default-max-ms
export const DEFAULT_MAX_MS = 8000;
export const MIN_HONEST_FRAMES = 40;      // → ai_util.md#min-honest-frames
export const MIN_HONEST_MS = 4000;        // → ai_util.md#min-honest-ms
// → ai_util.md#bestnoise
export let _bestNoise = Infinity;

// → ai_util.md#verbs
export const VERBS = [
  { name: 'help',    key: '?',      use: 'help [verb]',                 desc: 'List every command, or explain one.' },
  { name: 'legend',  key: 'legend', use: 'legend',
    desc: 'Opens the full-screen guide to every Handy Bot command \u2014 a table of contents, jump-links, a sticky heading that tracks where you are scrolled to, and a Fast/Normal/Full detail toggle. Content is derived live from this same VERBS table, so it can never fall out of date with what help prints.' },
  { name: 'split',   key: 'split', use: 'split',
    desc: 'Toggles a second pane beside the transcript. Left keeps running whatever you queue; right fills with one line per completed test \u2014 seconds, bytes, verdict \u2014 plus a running count of tracked tests marked. Starts OFF; toggling on never clears or replaces the left pane.' },
  { name: 'touch',   key: 'touch',  use: 'touch capture [secs=8] | touch probe | touch report',
    desc: 'CAPTURE records real pointer routes for secs seconds \u2014 use the app normally, do not aim at anything. PROBE divides the recording into regions by where you actually touched, not a grid, then re-taps each one at randomized human-like timing and reports Yes/No/Maybe/Skip. REPORT reprints the last verdict. The math (clustering, jitter, classification) is gated headlessly in check-touch-probe.mjs; whether a tap FELT right is an eye question, not this verb\'s to answer.' },
  { name: 'probe',   key: 'probe',  use: 'probe [frames=180] [maxSec=8]', desc: 'Measure N frames OR maxSec, whichever comes first. Prints ONE copyable block.' },
  { name: 'ab',      key: 'ab',     use: 'ab <knob> <a> <b> [frames] [maxSec]', desc: 'Run the knob at A then B and print the delta. Each leg is time-boxed.' },
  { name: 'curve',   key: 'curve',  use: 'curve <knob> <v1> <v2> [v3...] [xN] [fN]', desc: 'N values INTERLEAVED over N rounds, fitted. Prints slope, R2, and a noise floor measured from its own round spread. Replaces ab + null controls.' },
  { name: 'report',  key: 'report', use: 'report',                     desc: 'The decision ledger for the last list: what answered, what was skipped, and which earlier step cost it.' },
  { name: 'rest',    key: 'rest',   use: 'rest [sec=90]',               desc: 'Idle the engine to cool the device, then re-measure the floor. Heat is the binding budget on this hardware.' },
  { name: 'floor',   key: 'floor',  use: 'floor [rounds=4] [frames=30]', desc: 'What can this device resolve right now? Repeats a burst with nothing changed; the spread IS the floor. Run it before a battery.' },
  { name: 'knob',    key: 'knob',   use: 'knob <key> [value|auto]',     desc: 'Read a knob, set it, or release it back to AUTO.' },
  { name: 'knobs',   key: 'knobs',  use: 'knobs [filter]',              desc: 'List every knob in the catalog (optionally filtered).' },
  { name: 'buttons', key: 'btns',   use: 'buttons [filter]',            desc: 'List every widget the GUI Editor can place.' },
  { name: 'ledger',  key: 'ledger', use: 'ledger',                      desc: 'THE FIELD LEDGER — per-renter grid dims, weight, ms, idle share.' },
  { name: 'smooth',  key: 'smooth', use: 'smooth',                      desc: 'WHAT THE BLUR COSTS — smoothing ms per renter, and what the zero-smoothing renters hold and never write.' },
  { name: 'tree',    key: 'tree',   use: 'tree [n=12]',                 desc: 'Slowest N MsProbe labels by average ms.' },
  { name: 'sim',     key: 'sim',    use: 'sim',                         desc: 'window.Sim dump — buffers, scales, live engine readouts.' },
  { name: 'layout',  key: 'layout', use: 'layout',                      desc: 'Orientation, grid cols/rows, live page, widget census.' },
  { name: 'spawn',   key: 'spawn',  use: 'spawn <n>',                   desc: 'Ask the engine for N planets (uses the live spawn door).' },
  { name: 'reset',   key: 'reset',  use: 'reset',                       desc: 'Reset the simulation (window.Sim.reset).' },
  { name: 'js',      key: 'js',     use: 'js <expr>',                   desc: 'Escape hatch — evaluate against window.__GG / window.Sim.' },
  { name: 'copy',    key: 'copy',   use: 'copy',                        desc: 'Copy the last report block to the clipboard.' },
  { name: 'cls',     key: 'cls',    use: 'cls',                         desc: 'Clear the transcript (history and knobs untouched).' },
  { name: 'recipes', key: 'recipes',use: 'recipes',                     desc: 'List every named recipe and the command lines it runs.' },
  { name: 'run',     key: 'run',    use: 'run <recipe-id>',             desc: 'Run a recipe — its lines execute in order, visibly.' },
  { name: 'sweep',   key: 'sweep',  use: 'sweep [filter]',              desc: 'Wiring test — move each knob low/high and report the ones that changed nothing.' },
  { name: 'panels',  key: 'panels', use: 'panels <tile|scale|show|reset> [n]', desc: 'Fix every debug panel to one size and tile them across the screen.' },
  { name: 'export',  key: 'export', use: 'export',                       desc: 'Save the whole transcript as a .txt file \u2014 use this instead of COPY for long runs.' },
  { name: 'gap',     key: 'gap',    use: 'gap [ms]',                     desc: 'Read or set the pause between queued commands (the slider sets it too).' },
  { name: 'stop',    key: 'stop',   use: 'stop',                         desc: 'Abort the rest of a running TODO list after the current command.' },
  { name: 'clip',    key: 'clip',   use: 'clip [caps|assist|apply]',      desc: 'D.3 \u2014 HOW MANY CHARACTERS SURVIVE A COPY, MEASURED. The payload marks its own offset every 32 bytes, so the readback reports the EXACT cut, not just that it got shorter. AUTO walks a ladder through the clipboard; ASSISTED needs one paste and measures the WHOLE chain including the destination app, which AUTO cannot see. Three runs per rung \u2014 if they disagree it reports UNSTABLE and refuses to set a cap.' },
  { name: 'flow',    key: 'flow',   use: 'flow [all|why|ask]',           desc: 'THE ROUTE, NOT THE LEADERBOARD \u2014 every probed step in the order the frame takes it, cost PER FRAME (not per call), and what it skipped. `why` names the stall and the exact milliseconds that must come off it to FIT. `ask` builds the paste block for when the arithmetic runs out. Reads the same snapshot the Flow page draws, so the two cannot disagree.' },
  { name: 'coverage',key: 'cover',  use: 'coverage',                     desc: 'THE COVERAGE LEDGER \u2014 what MsProbe accounts for and what is hiding inside each parent.' },
  { name: 'intent',  key: 'intent', use: 'intent empty',                 desc: 'DECLARE THE RUN \u2014 marks a fact ASSUMED so the planner opens the gate, and says so.' },
  { name: 'avg',     key: 'avg',    use: 'avg [sec=10] [settle=3] [repeats=6]', desc: 'THE HELD AVERAGE IN REPEATS \u2014 N sub-means, so a steady cost can be told apart from a smeared spike.' },
  { name: 'stamp',   key: 'stamp',  use: 'stamp [json]',                 desc: 'THE STAMPER\u2019S INPUT \u2014 what gen-stamp.mjs will write, what it will refuse, and what has no address yet.' },
  { name: 'bench',   key: 'bench',  use: 'bench [cycle N|mark ID|export|clear]', desc: 'THE MS BATTERY CALENDAR \u2014 three loads, when each last ran, and how long until it is due.' },
  { name: 'rates',   key: 'rates',  use: 'rates [hz hz hz]',             desc: 'THE RATE SWEEP \u2014 drives screenTargetFps across every rate and reports what the glass actually delivered, and whether each one divides the panel evenly. Silent until done, ~90s. Measures REACH, not capability: an OS cap upstream of the compositor is invisible to it.' },
  { name: 'bands',   key: 'bands',  use: 'bands [raw [n]]',              desc: 'The WHOLE frame: lag / js / gap, and whether lag is ours or the browser\u2019s. `raw` walks the 120-frame rings and tests the identity gap+lag+js==period on the MEAN, which separates a bad timestamp from bad bookkeeping. Read-only.' },
  { name: 'residue', key: 'resid',  use: 'residue [purge|purgeall]',     desc: 'Knobs stuck MANUAL \u2014 governors that cannot steer. Purge releases them to AUTO.' },
  { name: 'stars',   key: 'stars',  use: 'stars',                        desc: 'THE STAR ATLAS BUDGET \u2014 requested vs granted frames/scale and the megabytes.' },
  { name: 'pixels',  key: 'pix',    use: 'pixels [n]',                   desc: 'RENDER PATH SHOOTOUT \u2014 drawImage vs pixel verse, on THIS device. The reading the design waits on.' },
  { name: 'predict', key: 'pred',   use: 'predict',                      desc: 'THE EVENT SCHEDULE \u2014 committed predictions, when they fire, and the P that bought them.' },
  { name: 'scale',   key: 'scale',  use: 'scale [px]',                   desc: 'THE SCALE \u2014 what one pixel IS in metres, the star it implies, and real gravity at a distance.' },
  { name: 'warm',    key: 'warm',   use: 'warm [maxFrames=240]',         desc: 'Wait until the gravity grid is WARM before measuring. A cold grid measures the wrong engine.' },
  { name: 'profile', key: 'prof',  use: 'profile [name <you>|prefs|export [kinds]|import|replace]', desc: 'THE PROFILE PAGE \u2014 who you are, hours worked, and EVERY preference this app keeps. Export a bundle in one browser, import it in another: localStorage does not cross browsers.' },
  { name: 'caps',    key: 'caps',   use: 'caps',                         desc: 'WHAT THIS SHELL CAN DO \u2014 share, clipboard, downloads, file picker, secure context. Read ONCE, before anything promises anything.' },
  { name: 'frame',   key: 'frame',  use: 'frame [reset]',                desc: 'WHERE THIS WINDOW SITS \u2014 centre, size, viewport. Drag the title strip, size from the corner; both are remembered. `reset` re-centres.' },
  { name: 'history', key: 'hist',  use: 'history [panel|date|size|version|duration|better|<template>|stats|todo|export|clear]', desc: 'THE HISTORY BANK \u2014 every template run, with its version, its floor and its delta. WORKED/BROKE only outside the noise; everything else is UNKNOWN.' },
  { name: 'version', key: 'ver',   use: 'version',                      desc: 'The build. Name, serial, date \u2014 and the number that makes two readings comparable.' },
  { name: 'template',key: 'tpl',    use: 'template [<id>|add <id>|queue|run|clear]', desc: 'TEST TEMPLATES \u2014 a recipe that declares its PRECONDITIONS and what no command can decide. Queue several; the MORE button is the same thing with a thumb.' },
  { name: 'share',   key: 'share',  use: 'share [all|brief|now]',        desc: 'SHARE WITH CLAUDE \u2014 arm the run for the \u2192 CLAUDE button. `brief` strips everything without a number or a verdict. A recipe can arm it; only a tap can send it.' },
  { name: 'fidelity',key: 'fid',    use: 'fidelity [test|raw|anim]',          desc: 'THE FIDELITY REGISTER \u2014 real vs approximated vs cached, per channel, with UNKNOWN where no counter exists. `test` self-tests the instrument, `anim` self-tests the animation queue.' },
  { name: 'mask',    key: 'mask',   use: 'mask [off|all|nth <n>|adapt|m1|red <1-4>]', desc: 'THE RESKIP READING \u2014 keys on, reskip %, and the fps the mask is asking for. Drives ADAPT, M1 and RED from a recipe; bare, it just reads. Says NOT SETTLED until a phase closes.' },
  { name: 'man',     key: 'MAN',    use: 'man [on|off|log]',                  desc: 'THE MAN LOCK \u2014 automation may only write manual overrides while this is OPEN. Locked by default. Refusals are counted; writes are logged. Your own hand is never gated.' },
  { name: 'carry',   key: 'carry',  use: 'carry [all|brief|vault|paste|post [secret]|max <n>]', desc: 'THE CLIPBOARD PORT \u2014 for shells with no reachable files. Cuts the payload into numbered parts and hands them out COPY 1/5, 2/5 \u2026 `vault` carries EVERY localStorage key; `paste` lands it in the new browser; `post` uploads it to a temporary host and hands back ONE URL \u2014 add `secret` to seal it so the host cannot read it.' },
  { name: 'ink',     key: 'ink',    use: 'ink [<swatch>|<r> <g> <b>|list|reset]', desc: 'THE PALETTE DOOR \u2014 the canvas accent every debug surface draws with, changed live and kept across reloads. Bare, it reads. The sheet stays the base; `reset` returns to it. NOTHING AUTOMATIC MAY TOUCH THIS \u2014 it is not a knob, so no governor and no auto-tuner has a lever on it.' },
  { name: 'power',   key: 'power',  use: 'power [reset]',                     desc: 'THE BATTERY NEED \u2014 first call anchors, second call divides. %/hour and hours-from-full. Refuses on a charger, refuses under ten minutes, UNKNOWN where getBattery is absent.' },
  { name: 'prime',   key: 'prime',  use: 'prime [last]',                      desc: 'THE PRIME TEST \u2014 the largest particle count this device holds at its OWN refresh, read from the glass and never assumed. Measures the empty world first, climbs the ladder returning to base every rung, re-runs a fixed anchor to catch thermal throttle, bisects the edge, then re-measures the winner because one run is not a result. `last` reads the stored answer.' },
  { name: 'hour',    key: 'hour',   use: 'hour [minutes=60] [title=..] [probe=off] [console=off] [hz=..] [key=frameMs] | hour stop', desc: 'THE LONG RUN \u2014 arms a silent window, samples once a second, and says NOTHING until it closes. The board shows title, subtitle, description and progress; no running number reaches a surface, because a number on screen invites a decision and a decision mid-window ends the window. On close it banks the row, bakes the four strings and writes the pages.' },
  { name: 'mx',      key: 'mx',     use: 'mx [cap [n]|prune [n=12]|drop <runId>]',     desc: 'THE MEASURE CACHE \u2014 the index of finished runs: title, subtitle, short description, stamp, and BETTER or WORSE than the last run of the same template. Index only; bodies live in pages so they are never in the transcript. `cap` reads or moves the characters-per-page ceiling \u2014 the same knob as the PAGE slider, so a recipe and a thumb cannot disagree. Moving it applies to the NEXT run; pages already cut keep their own cap and print it.' },
  { name: 'page',    key: 'page',   use: 'page <runId> [n=1]',                 desc: 'ONE PAGE INTO THE COPY BLOCK. Every page carries its own header, so a page pasted somewhere else still says what it is, when it ran and whether it beat last time. Capped so a paste cannot silently truncate.' },
  { name: 'pianos',  key: 'pianos', use: 'pianos [sub]',                 desc: 'The clock pianos \u2014 VsyncProbe and PhysicsPiano read out together. Was TYPEABLE BUT UNDOCUMENTED until 1.002: it existed as a handler with no entry here, so help and learn could not see it.' },
  { name: 'todo',    key: 'todo',   use: 'todo [add|done|all] [text]',   desc: 'The repo todo door from inside the console. `add` appends, `done <n>` closes one, `all` lists closed too. Was TYPEABLE BUT UNDOCUMENTED until 1.002.' },
  { name: 'bytes',   key: 'bytes',  use: 'bytes [base|map [own]|read <str>]', desc: 'THE SESSION AS THREE SHORT STRINGS. K1 is what is set, T1 is when each tracked test last ran, D1 is what moved since the baseline. Small enough for a phone clipboard and cheap enough to paste anywhere. Every string carries a knob-table fingerprint, so a string from another build is REFUSED rather than decoded onto the wrong knobs. `bytes map` emits the LEGEND for those indices \u2014 the one part of an export that cannot describe itself.' },
  { name: 'learn',   key: 'learn',  use: 'learn [verb|voice|all]',       desc: 'THE TUTORIAL, INSIDE THE BOT. Every command with a worked example you can type as-is. `learn` indexes them and NAMES THE GAPS. `learn <command>` explains one. `learn voice <name>` changes WHO is explaining \u2014 twenty of them, from Plain to a Zebra \u2014 and never what is typed. `learn all` prints the lot.' },
  { name: 'grow',    key: 'grow',   use: 'grow <profile> [Np] [Nhz]',   desc: 'THE LONG RUN, 5-10 minutes. Archives your tuning, resets, measures a noise floor, then searches every ranged knob at a chosen load for a chosen objective and VERIFIES the winners together. Clears the screen and prints one result. Profiles: idle, best quality, best performance, best battery saver, best night thinking, best power connected. Np sets planets, Nhz the target rate \u2014 with no Nhz it uses the REAL panel Hz. `hello restore` undoes it.' },
  { name: 'hello',   key: 'hello',  use: 'hello [knobs|restore]',              desc: 'HELLO WORLD \u2014 THE RAW TEST. Archives every hand-set knob, resets the engine to code defaults and PROVES the reset took, drives the raw profile (no skipping, no partial refresh, full resolution, the panel decides the rate), finds the ceiling, then sweeps every ranged knob at that load. `knobs` shows what is hand-set without touching anything \u2014 run it first. `restore` puts your tuning back.' },
];
export const VERB = Object.fromEntries(VERBS.map(v => [v.name, v]));

export const _n = (v, d) => { const x = parseFloat(v); return Number.isFinite(x) ? x : d; };
export const _pad = (s, w) => String(s).padEnd(w).slice(0, Math.max(w, String(s).length));
export const _f = (v, p = 2) => (Number.isFinite(v) ? v.toFixed(p) : '—');

// → ai_util.md#originof
export const originOf = () =>
  (typeof location !== 'undefined' && location.origin) ? location.origin : '(no origin)';
