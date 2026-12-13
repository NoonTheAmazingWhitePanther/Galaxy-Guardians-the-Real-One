/**
 * scripts/_dom-shim.mjs
 *
 * The smallest DOM that lets a module GRAPH evaluate under node, so a split can
 * be compared against its pre-split original at runtime.
 *
 * One file because it was hand-rolled six times during GG438 and was wrong
 * three of those times — missing navigator, missing style.setProperty, missing
 * head.appendChild — and each time the failure looked like a broken split for a
 * minute before it turned out to be a broken shim.
 *
 * It is NOT a browser. It exists so imports resolve and top-level code runs;
 * anything that actually depends on layout or paint must be checked on device.
 */
const noop = () => {};
const anything = () => new Proxy(noop, { get: (t, k) => (k === 'then' ? undefined : anything()), apply: () => anything() });

const style = new Proxy({}, { get: () => noop, set: () => true });
// `children` and a real appendChild, so code that BUILDS a DOM can be checked
// at all. With appendChild as a noop, a panel that rendered nothing and a panel
// that rendered correctly were indistinguishable — the same empty-set pass the
// stubbed localStorage was giving. Still not a browser: no layout, no paint.
const el = () => ({
  style, width: 0, height: 0, dataset: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  children: [],
  set innerHTML(v) { this._html = v; if (!v) this.children.length = 0; },
  get innerHTML() { return this._html || ''; },
  appendChild(c) { this.children.push(c); return c; },
  removeChild: noop, addEventListener: noop, removeEventListener: noop,
  setAttribute: noop, getAttribute: () => null, remove: noop, focus: noop, blur: noop,
  getBoundingClientRect: () => ({ x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 }),
  getContext: () => new Proxy({}, { get: () => anything() }),
  querySelector: () => null, querySelectorAll: () => [], insertBefore: noop,
});

globalThis.window = globalThis;
globalThis.document = {
  documentElement: el(), body: el(), head: el(),
  createElement: el, createElementNS: el, createTextNode: el,
  // getElementById returns an ELEMENT, not null. Returning null made
  // js/main.js throw `Cannot read properties of null (reading 'getContext')`
  // and hid everything downstream — which is how the TetrisFan ReferenceError
  // reached the device instead of being caught here (2026-08-03).
  getElementById: el, querySelector: el, querySelectorAll: () => [],
  addEventListener: noop, removeEventListener: noop, readyState: 'complete',
};
globalThis.devicePixelRatio = 1;
globalThis.addEventListener = noop;
globalThis.removeEventListener = noop;
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop, addListener: noop });
globalThis.requestAnimationFrame = (fn) => setTimeout(() => fn(performance.now()), 0);
globalThis.cancelAnimationFrame = clearTimeout;
// A REAL in-memory localStorage, with `length` and `key(i)`. The stub version
// returned null from getItem and swallowed setItem, so every check that
// touched storage passed by doing nothing — which is the empty-set green tick
// this repository keeps paying for. A harness that cannot fail is not a
// harness.
const _lsMap = new Map();
globalThis.localStorage = {
  getItem: (k) => (_lsMap.has(String(k)) ? _lsMap.get(String(k)) : null),
  setItem: (k, v) => { _lsMap.set(String(k), String(v)); },
  removeItem: (k) => { _lsMap.delete(String(k)); },
  clear: () => _lsMap.clear(),
  key: (i) => [..._lsMap.keys()][i] ?? null,
  get length() { return _lsMap.size; },
};
globalThis.innerWidth = 360; globalThis.innerHeight = 682;
if (!('navigator' in globalThis) || !globalThis.navigator.userAgent) {
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'node', hardwareConcurrency: 4 }, configurable: true });
}
