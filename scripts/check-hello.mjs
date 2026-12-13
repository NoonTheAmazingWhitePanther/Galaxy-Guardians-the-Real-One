// check-hello — the safety properties of the raw test. The check must not share the bug:
// it asserts ORDER and REFUSAL, which no amount of correct knob-setting would give you.
import fs from 'fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
/* → check-hello.md#paths
 * These five reads were BARE FILENAMES, so this gate only ran if you happened
 * to cd into js/debug/ai first — and nobody did, so it has been throwing
 * ENOENT and reporting nothing about `hello` for as long as it has existed.
 * A gate that cannot open its subject is not red. It is silent. */
const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const rd = (p) => fs.readFileSync(join(ROOT, p), 'utf8');
const H=rd('js/debug/ai/ai_hello.js'), R=rd('js/debug/ai/hello/he_raw.js'),
      S=rd('js/debug/ai/hello/he_sweep.js'), C=rd('js/debug/de_ai-console.js'),
      U=rd('js/debug/ai/ai_util.js');
let P=0,F=0;const t=(n,c,d='')=>{c?P++:F++;console.log((c?'PASS  ':'FAIL  ')+n+(c?'':'   '+d));};

// --- wiring: the fault that shipped in 1.019 ---
t('hello imported by barrel', /import \{ hello \}/.test(C));
t('hello in PARTS', /PARTS = \[[^\]]*\bhello\b/.test(C));
t('hello verb registered', /name: 'hello'/.test(U));
t('parts imported by ai_hello', /he_raw\.js/.test(H) && /he_sweep\.js/.test(H));

// --- ARCHIVE BEFORE WIPE: the property that protects months of tuning ---
const iArc=H.indexOf('_helloArchive()'), iRun=H.indexOf('const arc = this._helloArchive()'),
      iReset=H.indexOf('const v = this._helloReset()');
t('archive is called before reset', iRun>0 && iReset>iRun, `arc@${iRun} reset@${iReset}`);
t('archive reads back before trusting', /back !== payload/.test(H));
t('reset REFUSES when archive fails', /refusing to reset[\s\S]{0,220}Nothing was changed/.test(H));
t('archive captures manual list too', /manual: this\._helloManualNow\(\)/.test(H));
t('restore door exists', /cmd_hello_restore/.test(H));
t('restore refuses corrupt archive', /archive is corrupt[\s\S]{0,40}not restoring/.test(H));

// --- RESET MUST BE PROVEN ---
t('reset clears the persisted key, not just memory', /PrefsStore\.clear\(\)/.test(H));
t('reset is verified by read-back', /_helloVerifyClean/.test(H));
t('run STOPS when reset did not take', /RESET DID NOT TAKE[\s\S]{0,400}STOPPING/.test(H));

// --- RAW PROFILE HONESTY ---
t('every RAW entry carries a justification', (R.match(/\{ key:/g)||[]).length === (R.match(/why:/g)||[]).length);
t('missing knobs are NAMED, not skipped', /NOT IN gv_knobs/.test(R));
t('raw profile is read back', /_rawVerify/.test(R));
t('run stops if raw did not take', /the raw profile did not take/.test(H));
t('coverage prints the UNCLASSIFIED count', /UNCLASSIFIED/.test(R));
t('does NOT claim to be everything', /NOT "everything on top of everything"/.test(R));

// --- SWEEP ---
t('sweep runs at load, not empty', /Sim\.spawn\(bodies\)/.test(S));
t('sweep restores each knob after both legs', /finally \{[\s\S]{0,140}ManualOverrides\.reset\(key\)/.test(S));
t('sweep re-takes a reference for throttle', /refLast = /.test(S));
t('sweep abandons on throttle', /ABANDONED at knob/.test(S));
t('sweep judges in beats as well as ms', /B\.dropped - A\.dropped/.test(S));
t('zero ceiling skips the sweep with a reason', /THE CEILING IS ZERO[\s\S]{0,300}Stage 3 is skipped/.test(H));

// --- no dead code of the kind found in review ---
t('no unused beatsSrc field', !/beatsSrc/.test(S));
console.log(`\n${P} PASS / ${F} FAIL`);process.exit(F?1:0);
