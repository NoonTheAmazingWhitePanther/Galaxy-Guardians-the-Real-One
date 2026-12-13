// → mb_state.md#file
// @role: the three pieces of live state — root element, open tab, night flag — and the band height derived from them

import { BAND } from './mb_metrics.js';
export const STATE = {
  _root: null, _strip: null, _panel: null, _api: null,
  _openTab: -1,
  night: true,             // → mb_state.md#state

  bandHeight() { return BAND; },
};
