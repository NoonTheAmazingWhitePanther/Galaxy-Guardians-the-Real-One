// → dl_render-path.md#file
// @role: the three-state render path cell, plus the say-what-changed helper that names the path out loud

import { InDroplist } from './dl_core.js';

// → dl_render-path.md#section
InDroplist.section('RENDER');
import { ManualOverrides, RENDER_PATHS, renderPath } from '../../core/co_governor.js';
// → dl_render-path.md#rpnext
const _rpNext = () => (Math.round(ManualOverrides.get('renderMode', 0)) + 1) % RENDER_PATHS.length;
// → dl_render-path.md#rpsay
const _rpSay = (changed) => {
  const p = renderPath();
  const head = `RENDER PATH ${changed ? '\u2192' : '\u2014'} ${p.name}  (${p.v + 1}/${RENDER_PATHS.length})`;
  try {
    if (changed) window.UpdateFeed?.user(`${head}  \u00b7 ${p.line}`);
    else         window.UpdateFeed?.system(`${head}  \u00b7 ${p.line}  \u00b7 LONG-PRESS to change`);
  } catch (_) {}
};

InDroplist.register({
  id: 'render-path', name: 'RENDER PATH', glyph: '\ud83e\uddee', kind: 'toggle', directional: false,
  // → dl_render-path.md#probe
  probe: () => !!ManualOverrides.renderMode && typeof ManualOverrides.set === 'function',
  desc: 'THREE paths, same picture, different machine: HARDWARE FULL (drawImage \u2014 the GPU blits) \u00b7 SOFTWARE FULL (the pixel verse, one union upload) \u00b7 SOFTWARE DIVIDED (the pixel verse, N disjoint uploads). TAP reads the current path and changes nothing; LONG-PRESS advances it. Which is fastest is a MEASUREMENT (\u00a718) \u2014 run `pixels` on the device. NOTE: nothing in js/rendering/ reads renderMode yet, so this states the intent, not the frame.',
  // → dl_render-path.md#state
  state: () => renderPath().v >= 1,
  face:  () => renderPath().tag,
  // → dl_render-path.md#fn
  fn() { _rpSay(false); },
  // → dl_render-path.md#hold
  hold() {
    ManualOverrides.set('renderMode', _rpNext());
    _rpSay(true);
    return true;
  },
});

