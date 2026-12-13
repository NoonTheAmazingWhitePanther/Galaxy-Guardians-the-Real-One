// → de_export-config.md#file
// @role: THE BARREL for js/debug/export-config/. The whole tuning state in one paste, because there is no devtools on the POCO. A DIFF and not a dump — changed knobs lead, everything else is a count

import { CAPTURE } from './export-config/ec_capture.js';
import { REPORT } from './export-config/ec_report.js';
import { DELIVER } from './export-config/ec_deliver.js';
import { TRIGGERS } from './export-config/ec_triggers.js';

const PARTS = [['CAPTURE', CAPTURE], ['REPORT', REPORT], ['DELIVER', DELIVER], ['TRIGGERS', TRIGGERS]];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[ExportConfig] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const ExportConfig = _asm;

if (typeof window !== 'undefined') window._ExportConfig = ExportConfig;

export default ExportConfig;
