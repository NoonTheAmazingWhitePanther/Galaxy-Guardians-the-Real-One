// → ma_aims-profiles.md#file
// @role: the three AIMS profiles — Trackpad, Joystick, Offset. Not three input modules but three sets of math for where the persistent aim point goes; everything downstream fires at the aim, not the raw finger
import { Aims } from './ma_aims.js';
import { AimsEdge } from './ma_aims-edge.js';

// → ma_aims-profiles.md#trackpad
const Trackpad = {
  id: 'trackpad',
  label: 'Trackpad',
  _lastX: 0, _lastY: 0,
  onDown(x, y) { this._lastX = x; this._lastY = y; },
  onMove(x, y) {
    Aims.aim.x += (x - this._lastX);
    Aims.aim.y += (y - this._lastY);
    this._lastX = x; this._lastY = y;
  },
  onUp() {},
  tick() {}
};

// → ma_aims-profiles.md#pan-accel
const PAN_ACCEL = 0.7, PAN_MAX = 3;
const Joystick = {
  id: 'joystick',
  label: 'Joystick',
  _anchorX: 0, _anchorY: 0,
  _dirX: 0, _dirY: 0,
  _power: 0,
  _held: false,
  onDown(x, y) {
    this._anchorX = x; this._anchorY = y;
    this._dirX = 0; this._dirY = 0; this._power = 0;
    this._held = true;
  },
  onMove(x, y) {
    const angle  = Math.atan2(y - this._anchorY, x - this._anchorX);
    const sector = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
    this._dirX = Math.cos(sector);
    this._dirY = Math.sin(sector);
  },
  onUp() {
    this._held = false;
    this._dirX = 0; this._dirY = 0; this._power = 0;
  },
  tick() {
    if (!this._held || (this._dirX === 0 && this._dirY === 0)) return;
    this._power = Math.min(this._power + PAN_ACCEL, PAN_MAX);
    Aims.aim.x += this._dirX * this._power;
    Aims.aim.y += this._dirY * this._power;
  }
};

// → ma_aims-profiles.md#offset
const Offset = {
  id: 'offset',
  label: 'Offset',
  _place(x, y) {
    const { signX, signY } = AimsEdge.computeSign(x, y, Aims.aim.offsetX, Aims.aim.offsetY);
    const raw = { x: x + Aims.aim.offsetX * signX, y: y + Aims.aim.offsetY * signY };
    const clamped = AimsEdge.clamp(raw.x, raw.y);
    Aims.aim.x = clamped.x;
    Aims.aim.y = clamped.y;
  },
  onDown(x, y) { this._place(x, y); },
  onMove(x, y) { this._place(x, y); },
  onUp() {},
  tick() {}
};

const _profiles = [Trackpad, Joystick, Offset];
let _activeIdx = 0;

export const AimsProfiles = {
  get active() { return _profiles[_activeIdx]; },

  cycle() {
    _activeIdx = (_activeIdx + 1) % _profiles.length;
    return _profiles[_activeIdx];
  },

  get all() { return _profiles; }
};

export default AimsProfiles;
