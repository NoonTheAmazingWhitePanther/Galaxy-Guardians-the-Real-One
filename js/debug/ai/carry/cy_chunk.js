// → cy_chunk.md#file
// @role: THE CHUNKER — pure, no DOM, no clipboard, testable in Node. Numbered parts with a hash each, so a partial paste is DETECTED and never silently accepted

export function ggHash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// → cy_chunk.md#carryid
export function carryId(text) { return ggHash(text).slice(0, 4).toUpperCase(); }

const HEAD = (i, n, id, c, t) => `##GG-CARRY ${i}/${n} v1 id=${id} c=${c} n=${n} t=${t}##`;
const FOOT = (i, n) => (i < n ? `##GG-END ${i}/${n} next=COPY ${i + 1}/${n}##`
                              : `##GG-END ${i}/${n} COMPLETE##`);

// → cy_chunk.md#carrychunks
export function carryChunks(text, max = 8000) {
  const src = String(text ?? '');
  const total = ggHash(src);
  const id = carryId(src);

  const OVERHEAD = 150;
  const budget = Math.max(200, (max | 0) - OVERHEAD);

  const bodies = [];
  let cur = '';
  const push = () => { if (cur !== '') { bodies.push(cur); cur = ''; } };

  for (const rawLine of src.split('\n')) {
    let line = rawLine;

    while (line.length > budget) {
      push();
      bodies.push(line.slice(0, budget - 1) + '\\');
      line = line.slice(budget - 1);
    }

    const add = (cur === '') ? line : '\n' + line;
    if (cur.length + add.length > budget) { push(); cur = line; }
    else cur += add;
  }
  push();
  if (!bodies.length) bodies.push('');

  const n = bodies.length;
  return bodies.map((body, k) => {
    const i = k + 1;
    const wrapped = `${HEAD(i, n, id, ggHash(body), total)}\n${body}\n${FOOT(i, n)}`;
    return { i, n, id, body, wrapped, chars: wrapped.length };
  });
}

// → cy_chunk.md#carryjoin
export function carryJoin(pasted) {
  const re = /##GG-CARRY (\d+)\/(\d+) v1 id=(\w+) c=(\w+) n=\d+ t=(\w+)##\n([\s\S]*?)\n##GG-END \d+\/\d+[^#]*##/g;
  const parts = new Map();
  let id = null, total = null, n = 0, corrupt = [];

  for (const m of String(pasted ?? '').matchAll(re)) {
    const [, iS, nS, pid, c, t, body] = m;
    const i = +iS;
    id ??= pid; total ??= t; n = Math.max(n, +nS);
    if (ggHash(body) !== c) { corrupt.push(i); continue; }
    if (pid !== id) { corrupt.push(i); continue; }
    parts.set(i, body);
  }

  const missing = [];
  for (let i = 1; i <= n; i++) if (!parts.has(i)) missing.push(i);

  let text = null, intact = false;
  if (n && !missing.length && !corrupt.length) {
    text = '';
    for (let i = 1; i <= n; i++) {
      const b = parts.get(i);
      if (i > 1) text += (text.endsWith('\\') ? '' : '\n');
      if (text.endsWith('\\')) text = text.slice(0, -1);
      text += b;
    }
    intact = ggHash(text) === total;
  }

  return { id, n, have: [...parts.keys()].sort((a, b) => a - b), missing, corrupt, text, intact };
}

export default { ggHash, carryId, carryChunks, carryJoin };
