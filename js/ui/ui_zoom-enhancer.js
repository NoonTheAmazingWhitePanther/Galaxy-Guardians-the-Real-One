// → ui_zoom-enhancer.md#file
// @role: the AIMS magnifier — the crop is always centred on aim.x/y and the crosshair always sits at the box's exact centre, so it needs no special case for whichever profile is computing the aim
import { Aims } from '../input/maps/static/ma_aims.js';
import { DEBUG_STATE } from '../debug/de_state.js';
import { AimsEdge, AUTOMATE_CLAMP_INSET } from '../input/maps/static/ma_aims-edge.js';

const BOX_SIZE      = 100;    // → ui_zoom-enhancer.md#box-size
const BOX_OFFSET_X  = -125;   // → ui_zoom-enhancer.md#box-offset-x
const BOX_OFFSET_Y  = -75;
const ZOOM_FACTOR   = 2;     // → ui_zoom-enhancer.md#zoom-factor
const SOURCE_SIZE   = BOX_SIZE / ZOOM_FACTOR;    // → ui_zoom-enhancer.md#source-size

export const ZoomEnhancer = {
  enabled: false,
  _canvas: null,       // → ui_zoom-enhancer.md#zoomenhancer
  _ctx: null,
  _sourceCanvas: null,

  init(sourceCanvas) {
    this._sourceCanvas = sourceCanvas;

    const c = document.createElement('canvas');
    c.id = 'zoom-enhancer-box';
    c.width  = BOX_SIZE;
    c.height = BOX_SIZE;
    c.style.position = 'fixed';
    c.style.zIndex = '90';
    c.style.borderRadius = '8px';
    c.style.border = '1px solid rgba(255,255,255,0.25)';
    c.style.boxShadow = '0 4px 16px rgba(0,0,0,0.5)';
    c.style.pointerEvents = 'none';    // → ui_zoom-enhancer.md#init
    c.style.display = 'none';
    document.body.appendChild(c);

    this._canvas = c;
    this._ctx = c.getContext('2d');
  },

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled && this._canvas) this._canvas.style.display = 'none';
    return this.enabled;
  },

  render() {
    if (!this.enabled || !this._canvas || !this._sourceCanvas) return;

    const aim = Aims.aim;
    const dpr = DEBUG_STATE.dpr || window.devicePixelRatio || 1;

    // → ui_zoom-enhancer.md#render
    const { signX, signY } = AimsEdge.computeSign(aim.x, aim.y, BOX_OFFSET_X, BOX_OFFSET_Y, BOX_SIZE, BOX_SIZE);
    let boxX = aim.x + BOX_OFFSET_X * signX;
    let boxY = aim.y + BOX_OFFSET_Y * signY;
    const inset = AUTOMATE_CLAMP_INSET;
    boxX = Math.min(Math.max(boxX, inset), window.innerWidth  - BOX_SIZE - inset);
    boxY = Math.min(Math.max(boxY, inset), window.innerHeight - BOX_SIZE - inset);
    this._canvas.style.left = `${boxX}px`;
    this._canvas.style.top  = `${boxY}px`;
    this._canvas.style.display = 'block';

    const srcCx = aim.x * dpr;
    const srcCy = aim.y * dpr;
    const srcHalf = (SOURCE_SIZE / 2) * dpr;

    this._ctx.clearRect(0, 0, BOX_SIZE, BOX_SIZE);
    try {
      this._ctx.drawImage(
        this._sourceCanvas,
        srcCx - srcHalf, srcCy - srcHalf, srcHalf * 2, srcHalf * 2,
        0, 0, BOX_SIZE, BOX_SIZE
      );
    } catch (_) {  }

    this._ctx.strokeStyle = 'rgba(255,200,80,0.85)';
    this._ctx.lineWidth = 1;
    this._ctx.beginPath();
    this._ctx.moveTo(BOX_SIZE / 2 - 6, BOX_SIZE / 2);
    this._ctx.lineTo(BOX_SIZE / 2 + 6, BOX_SIZE / 2);
    this._ctx.moveTo(BOX_SIZE / 2, BOX_SIZE / 2 - 6);
    this._ctx.lineTo(BOX_SIZE / 2, BOX_SIZE / 2 + 6);
    this._ctx.stroke();
  }
};

export default ZoomEnhancer;
