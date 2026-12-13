// → pt_view.md#file
// @role: THE SPRING VIEW CACHE — one structure-of-arrays snapshot per body, rebuilt only when the spring or particle count moves, evicted by age

const _svMap = new Map();
let _svStamp = 0;

export const bumpStamp = () => { _svStamp++; };

export function springView(body) {
  const ss = body.springs, ps = body.particles;
  let v = _svMap.get(body.id);
  if (v && v.slen === ss.length && v.plen === ps.length) { v.touch = _svStamp; return v; }

  const n = ss.length;
  v = {
    slen: n, plen: ps.length, touch: _svStamp,
    a: new Int32Array(n), b: new Int32Array(n),
    // → pt_view.md#springview
    stiff: new Float64Array(n), rest: new Float64Array(n), rest2: new Float64Array(n),
    break2: new Float64Array(n), wA: new Float64Array(n), wB: new Float64Array(n),
  };
  for (let i = 0; i < n; i++) {
    const sp = ss[i];
    if (sp.a < 0 || sp.a >= ps.length || sp.b < 0 || sp.b >= ps.length) { sp.broken = true; continue; }
    const pa = ps[sp.a], pb = ps[sp.b];
    const ma = (pa && pa.mass) || 1, mb = (pb && pb.mass) || 1;
    const tm = ma + mb;
    v.a[i] = sp.a; v.b[i] = sp.b;
    v.stiff[i] = sp.stiff;
    v.rest[i] = sp.restLen; v.rest2[i] = sp.restLen * sp.restLen;
    v.break2[i] = sp.breakAt * sp.breakAt;
    v.wA[i] = mb / tm; v.wB[i] = ma / tm;
  }
  _svMap.set(body.id, v);
  if (_svMap.size > 512) {
    const cut = _svStamp - 4096;
    for (const [k, x] of _svMap) if (x.touch < cut) _svMap.delete(k);
  }
  return v;
}
