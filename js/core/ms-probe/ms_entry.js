// → ms_entry.md#file
// @role: §27.1 THE LIST — gather dumb, calculate once. The hot path stores a float and bumps an index; everything else happens on the window walk
const WINDOW = 60;    // → ms_entry.md#window
const PACK   = 10;    // → ms_entry.md#pack

function _makeEntry() {
  return {
    buf: new Float32Array(WINDOW),
    i: 0,           // → ms_entry.md#makeentry
    windows: 0,
    grandTotal: 0,
    pub: null,
  };
}

// → ms_entry.md#record
function _record(e, ms) {
  e.buf[e.i++] = ms;
  if (e.i === WINDOW) _commit(e);
}

// → ms_entry.md#calc
function _calc(buf, n) {
  let sum = 0, mn = buf[0], mx = buf[0], psum = 0;
  const packs = [];
  for (let k = 0; k < n; k++) {
    const v = buf[k];
    sum += v;
    if (v < mn) mn = v; else if (v > mx) mx = v;
    psum += v;
    if ((k + 1) % PACK === 0) { packs.push(psum / PACK); psum = 0; }
  }
  if (n % PACK) packs.push(psum / (n % PACK));
  return {
    last: buf[n - 1], n, sum,
    avg: sum / n, min: mn, max: mx,
    packs,
    crowd: sum / n,
  };
}

function _commit(e) {
  e.pub = _calc(e.buf, e.i);
  e.windows++;
  e.grandTotal += e.pub.sum;
  e.i = 0;
}

const _probes = new Map();

function _get(label) {
  let e = _probes.get(label);
  if (!e) { e = _makeEntry(); _probes.set(label, e); }
  return e;
}

export { WINDOW, PACK, _makeEntry, _record, _calc, _commit, _probes, _get };
