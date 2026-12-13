// → ma_aims-edge.md#file
// @role: AIMS EDGE ASSIST — lets the Offset profile reach every corner, not just the ones the base offset favours. Two guarantees always hold: the cursor is never drawn off-screen, and the last 5% is reachable

export const EDGE_MARGIN_PCT = 0.05;    // → ma_aims-edge.md#edge-margin-pct
export const AUTOMATE_CLAMP_INSET = 4;    // → ma_aims-edge.md#automate-clamp-inset

const _state = {
  mode: 'normal',      // → ma_aims-edge.md#state
  automate: false
};

// → ma_aims-edge.md#disttorelevantedge
function _distToRelevantEdge(anchor, extent, baseOffset, elemSize) {
  if (baseOffset === 0) return Infinity;
  const cursor = anchor + baseOffset;    // → ma_aims-edge.md#cursor
  return baseOffset < 0
    ? cursor
    : extent - (cursor + elemSize);
}

// → ma_aims-edge.md#axissignhard
function _axisSignHard(anchor, extent, baseOffset, elemSize) {
  const margin = extent * EDGE_MARGIN_PCT;
  const d = _distToRelevantEdge(anchor, extent, baseOffset, elemSize);
  return d < margin ? -1 : 1;
}

// → ma_aims-edge.md#axistrouble
function _axisTrouble(anchor, extent, baseOffset, elemSize) {
  if (baseOffset === 0) return 0;
  const margin = extent * EDGE_MARGIN_PCT;
  const d = _distToRelevantEdge(anchor, extent, baseOffset, elemSize);
  if (d >= margin) return 0;
  const t = (margin - d) / (2 * margin);    // → ma_aims-edge.md#t
  return Math.max(0, Math.min(1, t));
}

export const AimsEdge = {
  get mode() { return _state.mode; },
  get automate() { return _state.automate; },

  // → ma_aims-edge.md#aimsedge
  cycleMode() {
    const order = ['normal', 'x', 'y', 'both'];
    _state.mode = order[(order.indexOf(_state.mode) + 1) % order.length];
    return _state.mode;
  },

  toggleAutomate() {
    _state.automate = !_state.automate;
    return _state.automate;
  },

  computeSign(anchorX, anchorY, baseOffsetX, baseOffsetY, elemW = 0, elemH = 0) {
    const w = window.innerWidth, h = window.innerHeight;

    if (_state.automate) {
      const troubleX = _axisTrouble(anchorX, w, baseOffsetX, elemW);
      const troubleY = _axisTrouble(anchorY, h, baseOffsetY, elemH);
      const t = Math.max(troubleX, troubleY);
      const scale = 1 - 2 * t;                   // → ma_aims-edge.md#scale
      return { signX: scale, signY: scale };     // → ma_aims-edge.md#computesign
    }

    const xEligible = (_state.mode === 'x' || _state.mode === 'both');
    const yEligible = (_state.mode === 'y' || _state.mode === 'both');
    return {
      signX: xEligible ? _axisSignHard(anchorX, w, baseOffsetX, elemW) : 1,
      signY: yEligible ? _axisSignHard(anchorY, h, baseOffsetY, elemH) : 1
    };
  },

  clamp(x, y) {
    const w = window.innerWidth, h = window.innerHeight;
    return {
      x: Math.min(Math.max(x, AUTOMATE_CLAMP_INSET), w - AUTOMATE_CLAMP_INSET),
      y: Math.min(Math.max(y, AUTOMATE_CLAMP_INSET), h - AUTOMATE_CLAMP_INSET)
    };
  }
};

export default AimsEdge;
