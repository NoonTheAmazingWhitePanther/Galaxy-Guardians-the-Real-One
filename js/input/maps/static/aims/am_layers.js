// → am_layers.md#file
// @role: which depths are live and how they blend. setActiveLayers is NOT here — it writes _dirty, so it lives in am_map.js
export const LAYERS = {
  // → am_layers.md#layers

  _activeLayers: null,

  blendLayers(depthsA, depthsB) {
    this.setActiveLayers([...new Set([...depthsA, ...depthsB])]);
  },
};
