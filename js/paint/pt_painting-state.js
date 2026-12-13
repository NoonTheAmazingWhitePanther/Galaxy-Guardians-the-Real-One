// → pt_painting-state.md#file
// @role: the global painting toggle and the spray brush — three spread levels cycled by long press, radii in CSS px, the same space as BRUSH_SPACING

const SPREAD_RADII = [20, 40, 70];       // → pt_painting-state.md#spread-radii
const SPRAY_COUNT  = [3, 5, 8];          // → pt_painting-state.md#spray-count

export const PaintingState = {
  enabled: false,   // → pt_painting-state.md#paintingstate

  spray: {
    enabled: false,
    level: 0,
  },

  toggle: () => {
    PaintingState.enabled = !PaintingState.enabled;
    return PaintingState.enabled;
  },

  set: (value) => {
    PaintingState.enabled = !!value;
  },

  isAllowed: () => PaintingState.enabled,

  pauseWhilePainting: false,

  togglePauseWhilePainting: () => {
    PaintingState.pauseWhilePainting = !PaintingState.pauseWhilePainting;
    return PaintingState.pauseWhilePainting;
  },

  isBlockingPhysics: (isHolding) => {
    return PaintingState.pauseWhilePainting && PaintingState.enabled && !!isHolding;
  },

  toggleSpray: () => {
    PaintingState.spray.enabled = !PaintingState.spray.enabled;
    return PaintingState.spray.enabled;
  },

  cycleSpread: () => {
    PaintingState.spray.enabled = true;
    PaintingState.spray.level = (PaintingState.spray.level + 1) % SPREAD_RADII.length;
    return PaintingState.spray.level;
  },

  get sprayRadius() { return SPREAD_RADII[PaintingState.spray.level]; },
  get sprayCount()  { return SPRAY_COUNT[PaintingState.spray.level]; },

  debugInfo: {
    get status() {
      return PaintingState.enabled ? 'ON' : 'OFF';
    }
  }
};
