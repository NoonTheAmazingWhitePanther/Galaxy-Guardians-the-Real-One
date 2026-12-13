// → mx_board.md#file
// @role: THE BOARD — title, subtitle, description, progress. Four fields and
// nothing else. The summaries left this surface because rendering them cost
// ~160ms in spikes and about 35% of all JS in the very windows they were
// describing. A board that changes the number it displays is not a board

const ID = 'gg-mx-board';

// → mx_board.md#rate
// ONE PAINT PER SECOND, HARD. An hour-long run is 3600 paints of four short
// strings. At panel rate it would be 324,000 and the instrument would be the
// experiment. The clamp is not a nicety, it is the reason the board is allowed
// to exist during a measured run at all.
export const PAINT_MS = 1000;

export const Board = {
  _el: null, _f: null, _last: 0, _prev: '',

  // → mx_board.md#mount
  mount() {
    if (typeof document === 'undefined') return null;
    if (this._el && document.body.contains(this._el)) return this._el;
    document.getElementById(ID)?.remove();

    const root = document.createElement('div');
    root.id = ID;
    // → mx_board.md#classes
    // THE LOOK IS NOT IN THIS FILE. Every colour, edge, size and radius is
    // css/base/01b_window.css under .gg-win and .gg-mx. What stays inline is
    // STATE: where the board sits, whether it is showing, and how far the bar
    // has run. A literal here would be a second palette, and this project has
    // already paid for one of those.
    root.className = 'gg-win gg-mx';
    root.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:118;box-sizing:border-box;display:none;';

    const mk = (cls, parent = root) => {
      const d = document.createElement('div');
      d.className = cls;
      parent.appendChild(d);
      return d;
    };
    // The four fields. No fifth element ships in this file; a fifth is how the
    // summaries came back last time.
    const title = mk('gg-mx__title');
    const sub   = mk('gg-mx__sub');
    const desc  = mk('gg-mx__desc');
    const track = mk('gg-mx__track');
    const fill  = mk('gg-mx__fill', track);
    const foot  = mk('gg-mx__foot');

    document.body.appendChild(root);
    this._el = root;
    this._f = { title, sub, desc, fill, foot };
    return root;
  },

  show(on = true) {
    const el = this.mount();
    if (el) el.style.display = on ? 'block' : 'none';
  },

  // → mx_board.md#set
  // SET IS RATE-CLAMPED AND DIFFED. Identical text is not written back to the
  // DOM: an unchanged textContent assignment still dirties layout, and four of
  // them a second for an hour is a cost the run would then be measuring.
  set({ title, subtitle, desc, progress, foot } = {}, force = false) {
    if (!this._f) this.mount();
    if (!this._f) return;
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (!force && now - this._last < PAINT_MS) return;
    this._last = now;

    const sig = `${title}\u0000${subtitle}\u0000${desc}\u0000${foot}\u0000${Math.round((progress || 0) * 200)}`;
    if (sig === this._prev) return;
    this._prev = sig;

    if (title    != null) this._f.title.textContent = title;
    if (subtitle != null) this._f.sub.textContent   = subtitle;
    if (desc     != null) this._f.desc.textContent  = desc;
    if (foot     != null) this._f.foot.textContent  = foot;
    if (Number.isFinite(progress)) {
      this._f.fill.style.width = `${Math.max(0, Math.min(1, progress)) * 100}%`;
    }
  },

  // → mx_board.md#clear
  clear() { this._prev = ''; this._last = 0; },

  unmount() {
    try { this._el?.remove(); } catch (_) {}
    this._el = null; this._f = null; this.clear();
  },
};

if (typeof window !== 'undefined') window._MxBoard = Board;

export default Board;
