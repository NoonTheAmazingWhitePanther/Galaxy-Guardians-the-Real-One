// → dl_painting.md#file
// @role: the painting cell

import { InDroplist } from './dl_core.js';

// → dl_painting.md#section
InDroplist.section('PAINT');
import { PaintingState } from '../../paint/pt_painting-state.js';
InDroplist.register({
  id: 'painting', name: 'PAINTING', glyph: '\ud83c\udfa8', kind: 'toggle', directional: false,
  probe: () => typeof PaintingState.toggle === 'function',
  desc: 'Toggle brush mode. One gesture, one job.',
  state: () => PaintingState.enabled,
  fn() { PaintingState.toggle(); },
});
