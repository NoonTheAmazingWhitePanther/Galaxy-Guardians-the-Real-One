// → dl_camera.md#file
// @role: PAN PAD, ZOOM, SELECTION, and the IN AIMS profile pack — everything that moves or picks

import { InDroplist, PAN_STEP, ZOOM_STEP } from './dl_core.js';

// → dl_camera.md#section
InDroplist.section('VIEW');
import { CameraModule } from '../../camera/ca_camera.js';
import { SelectionTool } from '../in_selection-tool.js';
import { InAims } from '../in_aims.js';
import { AimsProfiles } from '../maps/static/ma_aims-profiles.js';
// → dl_camera.md#probe

InDroplist.register({
  id: 'pan', name: 'PAN PAD', glyph: '\u271c', kind: 'action', directional: true,
  probe: () => !!CameraModule.cam,
  desc: 'The founding cluster: prime = don\u2019t move; every other pad pans its compass direction. Bigger cluster, farther pads, bigger steps.',
  fn(role, ctx) {
    const [dx, dy] = InDroplist.vec(role);
    const k = (PAN_STEP * (ctx.strength || 1)) / (CameraModule.cam?.zoom || 1);
    if (CameraModule.cam) { CameraModule.cam.x += dx * k; CameraModule.cam.y += dy * k; }
  },
});

InDroplist.register({
  id: 'zoom', name: 'ZOOM', glyph: '\ud83d\udd0d', kind: 'action', directional: true,
  probe: () => !!CameraModule.cam && typeof CameraModule.frameBodies === 'function',
  desc: 'Prime = FIT. North half zooms in, south half zooms out \u2014 farther pads, harder steps.',
  fn(role, ctx) {
    const cam = CameraModule.cam;
    if (!cam) return;
    // → dl_camera.md#fn
    if (role === 'prime') { CameraModule.frameBodies(); return; }
    const [, dy] = InDroplist.vec(role);
    const k = Math.pow(ZOOM_STEP, (ctx.strength || 1));
    const want = dy < 0 ? cam.targetZoom * k : cam.targetZoom / k;
    cam.targetZoom = Math.max(cam.minZoom, Math.min(cam.maxZoom, want));
  },
});

InDroplist.register({
  id: 'selection', name: 'SELECTION', glyph: '\u2b1a', kind: 'modes', directional: false,
  probe: () => typeof SelectionTool.toggle === 'function' && 'mode' in SelectionTool,
  desc: 'The Selection Tool pack. 1\u00d71: toggle, current mode. Grown: one pad per shape \u2014 box, polygon, individual.',
  state: () => SelectionTool.enabled,
  fn() { SelectionTool.toggle(); },
  packOff() { if (SelectionTool.enabled) SelectionTool.toggle(); },
  modes: [
    { id: 'box', name: 'BOX', glyph: '\u2b1a',
      desc: 'Rectangle selection \u2014 drag a rect, release captures.',
      state: () => SelectionTool.enabled && SelectionTool.mode === 'box',
      dialed: () => SelectionTool.mode === 'box',
      dial() { SelectionTool.mode = 'box'; },
      enter() { SelectionTool.mode = 'box'; if (!SelectionTool.enabled) SelectionTool.toggle(); } },
    { id: 'polygon', name: 'POLYGON', glyph: '\u2b20',
      desc: 'Free-form lasso \u2014 trace any path, release closes it.',
      state: () => SelectionTool.enabled && SelectionTool.mode === 'polygon',
      dialed: () => SelectionTool.mode === 'polygon',
      dial() { SelectionTool.mode = 'polygon'; },
      enter() { SelectionTool.mode = 'polygon'; if (!SelectionTool.enabled) SelectionTool.toggle(); } },
    { id: 'pointer', name: 'INDIVIDUAL', glyph: '\u27a4',
      desc: 'Singular picks \u2014 each tap toggles the nearest body.',
      state: () => SelectionTool.enabled && SelectionTool.mode === 'pointer',
      dialed: () => SelectionTool.mode === 'pointer',
      dial() { SelectionTool.mode = 'pointer'; },
      enter() { SelectionTool.mode = 'pointer'; if (!SelectionTool.enabled) SelectionTool.toggle(); } },
  ],
});

// → dl_camera.md#gotoprofile
{
  const gotoProfile = (pid) => {
    for (let i = 0; i < 4 && AimsProfiles.active.id !== pid; i++) AimsProfiles.cycle();
  };
  const mk = (pid, name, glyph, desc) => ({
    id: pid, name, glyph, desc,
    state: () => InAims.enabled && AimsProfiles.active.id === pid,
    dialed: () => AimsProfiles.active.id === pid,
    dial() { gotoProfile(pid); },           // → dl_camera.md#dial
    enter() { gotoProfile(pid); InAims.enable(); },
  });
  InDroplist.register({
    id: 'aims', name: 'IN AIMS', glyph: '\ud83c\udfaf', kind: 'modes', directional: false,
    probe: () => typeof InAims.enable === 'function' && typeof InAims.disable === 'function'
                  && typeof AimsProfiles.cycle === 'function' && !!AimsProfiles.active,
    desc: 'The alternative-pointer pack. 1\u00d71: toggle, current profile. Grown: one pad per profile.',
    state: () => InAims.enabled,
    fn() { InAims.enabled ? InAims.disable() : InAims.enable(); },
    packOff() { InAims.disable(); },
    modes: [
      mk('trackpad', 'PAD',            '\ud83d\udd90', 'Trackpad \u2014 relative delta, the aim moves by your finger\u2019s motion.'),
      mk('joystick', 'JOYSTICK',       '\ud83d\udd79', 'The whole screen is a joystick window \u2014 hold and lean.'),
      mk('offset',   'CLASSIC OFFSET', '\u2197\ufe0f', 'Classic offset \u2014 the aim rides above your finger.'),
    ],
  });
}
