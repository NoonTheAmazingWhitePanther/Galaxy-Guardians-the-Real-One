import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('governor', null);
const A = O.ok ? await import(O.url) : null;
const B = await import(mod('js/core/co_governor.js'));
const bad = [], ok = [], skip = [];
if (!O.ok) skip.push(`shape comparison against the pre-split original \u2014 ${O.why}`);

// 1 · export set
let acc = 0;
if (A) {
  const ea = new Set(Object.keys(A)), eb = new Set(Object.keys(B));
  for (const k of ea) if (!eb.has(k)) bad.push(`export missing after split: ${k}`);
  for (const k of eb) if (!ea.has(k)) bad.push(`export new after split: ${k}`);
  ok.push(`exports ${ea.size} → ${eb.size}`);
  
  // 2 · ManualOverrides own keys, IN ORDER
  const ka = Object.keys(A.ManualOverrides), kb = Object.keys(B.ManualOverrides);
  ok.push(`ManualOverrides own keys ${ka.length} → ${kb.length}`);
  if (ka.length !== kb.length) bad.push(`key count moved: ${ka.length} → ${kb.length}`);
  for (let i = 0; i < Math.max(ka.length, kb.length); i++)
    if (ka[i] !== kb[i]) { bad.push(`key order breaks at ${i}: ${ka[i]} vs ${kb[i]}`); break; }
  
  // 3 · descriptor KIND per key — the getter-freezing hazard
    acc = 0;
  for (const k of ka) {
    const da = Object.getOwnPropertyDescriptor(A.ManualOverrides, k);
    const db = Object.getOwnPropertyDescriptor(B.ManualOverrides, k);
    if (!db) { bad.push(`descriptor gone: ${k}`); continue; }
    const ta = da.get ? 'get' : typeof da.value === 'function' ? 'fn' : 'data';
    const tb = db.get ? 'get' : typeof db.value === 'function' ? 'fn' : 'data';
    if (ta === 'get') acc++;
    if (ta !== tb) bad.push(`descriptor kind changed on ${k}: ${ta} → ${tb}`);
    if (ta === 'data' && JSON.stringify(da.value) !== JSON.stringify(db.value))
      bad.push(`default value changed on ${k}`);
  }
  ok.push(`accessors preserved as accessors: ${acc}`);
  
  // 4 · OVERRIDE_DEFAULTS deep equal
  const oa = JSON.stringify(A.OVERRIDE_DEFAULTS), ob = JSON.stringify(B.OVERRIDE_DEFAULTS);
  if (oa !== ob) bad.push('OVERRIDE_DEFAULTS differs'); else ok.push(`OVERRIDE_DEFAULTS ${Object.keys(A.OVERRIDE_DEFAULTS).length} keys identical`);
  
  // 5 · every governor object, member for member
  for (const g of ['TrailGov','PhysicsGov','ScreenGov','RenderGov','InputGov','CacheGov']) {
    const x = Object.keys(A[g]), y = Object.keys(B[g]);
    if (x.join() !== y.join()) bad.push(`${g} members differ: ${x.length} vs ${y.length}`);
    else ok.push(`${g} ${x.length} members identical`);
  }
  
  // 6 · RENDER_PATHS + renderPath live behaviour
  if (JSON.stringify(A.RENDER_PATHS) !== JSON.stringify(B.RENDER_PATHS)) bad.push('RENDER_PATHS differs');
  if (A.renderPath().name !== B.renderPath().name) bad.push('renderPath() differs');
  else ok.push(`renderPath() → ${B.renderPath().name}`);
  if (A.ManualOverrides.renderPathName !== B.ManualOverrides.renderPathName) bad.push('renderPathName accessor differs');
}
else ok.push(`renderPathName → ${B.ManualOverrides.renderPathName}`);

// 7 · the proxy accessor still writes through set()
const p = B.ManualOverrides.renderFrameSkipProxy;
p.value = 3;
if (B.ManualOverrides.renderFrameSkip.value !== 3 || !B.ManualOverrides.renderFrameSkip.isManual)
  bad.push('renderFrameSkipProxy no longer routes through set()');
else ok.push('renderFrameSkipProxy writes through set(), isManual flipped');
B.ManualOverrides.reset('renderFrameSkip');

// 8 · Governor class + registry + resolveVariable end to end
B.GovernorRegistry.register('ManualOverrides', B.ManualOverrides);
const v = B.resolveVariable('ManualOverrides.renderScale.value');
v.set(0.5);
if (B.ManualOverrides.renderScale.value !== 0.5) bad.push('resolveVariable set() broken');
else ok.push('resolveVariable → set() → knob moved');
v.reset();
const gv = new B.Governor(v, { mode: 'mult', min: 0.25, max: 2, step: 2, manualKey: 'renderScale' });
ok.push(`Governor constructs · state ${gv.state}`);
if (B.default !== B.Governor) bad.push('default export is not Governor');
else ok.push('default export === Governor');

report(ok, bad, skip);
