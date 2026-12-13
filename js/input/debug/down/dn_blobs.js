// → dn_blobs.md#file
// @role: THE RESIZE SATELLITES — the three blobs the edit verb opens around a panel: scale content, keep ratio, reset

import { SatBlobs } from '../../../debug/de_sat-blobs.js';
import { syncAims } from './dn_claim.js';

export function openResizeBlobs(p, w, h) {
  SatBlobs.open(p, w, h, [
    {
      glyph: '⤢', title: 'Equal Scale content to the new size',
      onTap: (panel) => {
        const r = panel._lastResize;
        if (!r) return;
        const wr = r.toW / Math.max(1, r.fromW);
        const hr = r.toH / Math.max(1, r.fromH);
        const ratio = panel.keepTuningRatio ? Math.sqrt(wr * hr) : wr;
        panel.contentScale = Math.min(2.5, Math.max(0.4, (panel.contentScale || 1) * ratio));
        panel._chromeDirty = true;
        syncAims();
      },
    },
    {
      glyph: '∝', title: 'Keep other tuning ratio / free',
      toggle: () => p.keepTuningRatio,
      onTap: (panel) => { panel.keepTuningRatio = !panel.keepTuningRatio; },
    },
    {
      glyph: '↺', title: 'Reset size + content scale',
      onTap: (panel) => {
        panel.contentScale = 1;
        if (panel.minimized) { panel._userMinW = null; panel._userMinH = null; }
        else                 { panel._userW    = null; panel._userH    = null; }
        panel._chromeDirty = true;
        syncAims();
      },
    },
  ]);
}
