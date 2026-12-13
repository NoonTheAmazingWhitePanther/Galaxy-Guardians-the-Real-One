// → nt_hurt.md#file
// @role: what happens TO it — provoke, damage, banish, and the shouts each one picks

import { state } from '../../core/co_state.js';
import { SHOUT_MS, HP_MAX, RAGE_AT, TITAN_R, SHOUTS_PROVOKED, SHOUTS_RAGE, SHOUTS_HURT, SHOUTS_DYING, _pick } from './nt_consts.js';
export const HURT = {
  // → nt_hurt.md#hurt
  provoke(reason = 'the sun was touched') {
    this._provocations++;
    if (!this.active) {
      this.active = true;
      this.phase  = 'provoked';
      this.hp     = HP_MAX;
      this._theta = Math.random() * Math.PI * 2;
      this._shout = _pick(SHOUTS_PROVOKED);
      this._shoutUntil = performance.now() + SHOUT_MS;
      console.log('[NOON] provoked —', reason);
      return true;
    }
    if (this._provocations >= RAGE_AT && this.phase !== 'enraged') {
      this.phase  = 'enraged';
      this._shout = _pick(SHOUTS_RAGE);
      this._shoutUntil = performance.now() + SHOUT_MS;
      console.log('[NOON] enraged —', reason);
    }
    return true;
  },

  damage(n) {
    if (!this.active || this.phase === 'spent') return false;
    const before = this.hp;
    this.hp -= n;
    if (this.hp <= 0) {
      this.hp = 0;
      this.phase = 'spent';
      this._shout = _pick(SHOUTS_DYING);
      this._shoutUntil = performance.now() + SHOUT_MS * 2;
      this._shots.length = 0;
      state.flashes.push({ x: this.x, y: this.y, r: TITAN_R * 6, t: 0, life: 46, color: '#ffca6b' });
      state.flashes.push({ x: this.x, y: this.y, r: TITAN_R * 3, t: 0, life: 26, color: '#fff2cc' });
      console.log('[NOON] spent.');
      return true;
    }
    // → nt_hurt.md#damage
    const third = (v) => Math.ceil(v / (HP_MAX / 3));
    if (third(this.hp) !== third(before)) {
      this._shout = _pick(SHOUTS_HURT);
      this._shoutUntil = performance.now() + SHOUT_MS;
    }
    return true;
  },

  banish() {
    this.active = false;
    this.phase  = 'dormant';
    this._shots.length = 0;
    this._shout = null;
    this._provocations = 0;
    this._target = null;
    this._impacts.length = 0;
    this._hitCd.clear();
  },
};
