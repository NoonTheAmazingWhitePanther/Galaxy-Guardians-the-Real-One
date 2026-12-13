// → dn_extras.md#file
// @role: THE SELECTION PANEL'S OWN CONTROLS — eye, fit, the direction toggles and its drag handle; consulted only for the panel whose id is selection

import { SelectionPanelExtras } from '../../../debug/de_selection-panel-extras.js';
import { consume, beginPanelDrag } from './dn_claim.js';

export function extrasStage(self, e, panel, ctx) {
  if (panel.id !== 'selection') return false;
  const hit = SelectionPanelExtras.hitTest(panel, ctx.x, ctx.y, ctx.pw, ctx.ph);
  if (!hit) return false;

  if (hit === 'eye')  { SelectionPanelExtras.toggleEye(); return consume(e); }
  if (hit === 'fit')  { SelectionPanelExtras.fit();       return consume(e); }
  if (hit !== 'drag') { SelectionPanelExtras.toggleDirection(hit); return consume(e); }
  return beginPanelDrag(self, panel, ctx.x, ctx.y, e);
}
