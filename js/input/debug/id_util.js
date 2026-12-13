// → id_util.md#file
// @role: the input surface's shared constants and helpers, lifted verbatim
import { DebugRouter } from '../../debug/de_router.js';
import { LONG_PRESS_MS } from '../../buttons/bu_button-registry.js';
import { TuningLayer } from '../../tuning/tu_tuning-layer.js';
import { PanelMasterSlider } from '../../debug/de_panel-master.js';
import { MasterSliderRenderer } from '../../debug/de_master-slider-renderer.js';
import { PanelArrange } from '../../debug/de_panel-arrange.js';
import { PanelSnapGuides } from '../../debug/de_panel-snap-guides.js';
import { resolveVariable, resolveDynamicMax } from '../../core/co_governor.js';
import { DEBUG_STATE } from '../../debug/de_state.js';
import { InputState } from '../in_input.js';
import { SatBlobs } from '../../debug/de_sat-blobs.js';
import { SelectionTool } from '../in_selection-tool.js';
import { SelectionPanelExtras } from '../../debug/de_selection-panel-extras.js';
import { PanelInfo } from '../../debug/de_panel-info.js';
import { PanelPages } from '../../debug/maps/ma_panel-pages.js';
import { GraphPages } from '../../debug/maps/ma_graph-pages.js';
import { WorkWheel } from '../../debug/de_work-wheel.js';

// → id_util.md#marquee-hold-ms
export const MARQUEE_HOLD_MS = LONG_PRESS_MS;
// → id_util.md#swipe-px
export const SWIPE_PX = 60;
export const MARQUEE_SLOP    = 8;      // → id_util.md#marquee-slop
