// → mn_dom.md#file
// @role: the page handles and the render-scale ladder, lifted verbatim. Plain consts four sections read — the second thing blocking main.js from being split
export const canvas = document.getElementById("c");
export const ctx = canvas.getContext("2d", { alpha: false });
export const fpsEl = document.getElementById("fpsCounter");
export const fpsDetailEl = document.getElementById("fpsDetail");
export const cursorEl = document.getElementById("cursor");
export const uiEl = document.getElementById("ui");
export const slider = document.getElementById("size-slider");
export const pcountEl = document.getElementById("pcount");
export const gravSlider = document.getElementById("grav-slider");
export const gravVal = document.getElementById("grav-val");
export const RENDER_SCALE_LADDER = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
