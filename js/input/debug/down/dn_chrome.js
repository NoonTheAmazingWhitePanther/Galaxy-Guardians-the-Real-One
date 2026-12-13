// → dn_chrome.md#file
// @role: THE TITLE-BAR VERBS — minimize, pin, info, maximize, edit, shrink and section headers; every one acts instantly and starts no gesture

import { DebugRouter } from '../../../debug/de_router.js';
import { PanelInfo } from '../../../debug/de_panel-info.js';
import { consume, syncAims } from './dn_claim.js';

export function chromeStage(self, e, panel, ctx) {
  const hit = ctx.hit;

  if (hit.type === 'minimize' || (hit.type === 'button' && hit.control?.config?.__minimize__)) {
    panel.toggleMinimize(); syncAims(); return consume(e);
  }
  if (hit.type === 'pin')  { panel.togglePin(); syncAims(); return consume(e); }
  if (hit.type === 'info') { PanelInfo.toggle(panel); return consume(e); }

  if (hit.type === 'infoCopy' || hit.type === 'infoFontDown' || hit.type === 'infoFontUp') {
    if (hit.type === 'infoCopy') PanelInfo.copy(panel);
    else PanelInfo.fontDelta(hit.type === 'infoFontUp' ? 1 : -1, window._DebugRouter?.panels || []);
    return consume(e);
  }

  if (hit.type === 'maximize') { DebugRouter.maximizePanel(panel); return consume(e); }

  if (hit.type === 'edit') {
    const w = panel.w || 120, h = panel.h || 56;
    panel._lastResize = panel._lastResize || { fromW: w, fromH: h, toW: w, toH: h };
    self._openResizeBlobs(panel, w, h);
    return consume(e);
  }

  if (hit.type === 'shrink') {
    DebugRouter.shrinkToBar(panel);
    try { window.GGPrefs?.save?.(); } catch (_) {}
    return consume(e);
  }

  if (hit.type === 'sectionHeader') {
    panel.toggleSection(hit.key);
    panel._chromeDirty = true;
    return consume(e);
  }
  return false;
}
