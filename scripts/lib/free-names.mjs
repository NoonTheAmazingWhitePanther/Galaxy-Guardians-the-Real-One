// scripts/lib/free-names.mjs — ONE PRODUCER OF "IS THIS NAME FREE".
//
// ═══ WHY THIS WAS EXTRACTED ═══════════════════════════════════════════════
//
// Two gates asked the same question and gave different answers.
//
//   check-free-names-ast.mjs  parses with acorn and walks the real scope
//                             chain.  514 files, 0 findings.
//   check-free-names.mjs      matched with regexes.  4 findings, and all four
//                             were wrong.
//
// The four were: a local `const SETTLE = 6` in ai_ops.js, a local
// `const SETTLE_MS = 2000` in ai_world.js, the string literal 'todo' in
// ai_history.js, and the word "frame" inside a comment in ai_flow.js. Not one
// of them was a free variable. A gate that reports a local constant as a lost
// import teaches the person reading it to scroll past the section — and the
// next finding in that block will be a real one.
//
// ru_08, ONE PRODUCER PER VALUE, and the value here is a verdict. Two gates
// disagreeing about whether the tree is clean is worse than either answer,
// because the sweep prints both and neither wins.
//
// ru_06 also applies. The text gate shared its subject's blind spot: it judged
// JavaScript by looking at characters, which is the same mistake as the code
// it was hunting for. The AST walk cannot mistake a comment for a read.
//
// ═══ WHAT EACH GATE KEEPS ═════════════════════════════════════════════════
//
// The detection moves here. What check-free-names.mjs keeps is the part the
// AST gate never had — the CROSS-REFERENCE: given a genuinely free name, which
// module in the tree exports it. That is the diagnosis, and it is what turned
// `ReferenceError: LS_PREFIX is not defined` from a device mystery into a
// one-line fix. Detection and diagnosis are two jobs; they were fused into one
// bad regex.

import { readFileSync } from 'node:fs';
import * as acorn from 'acorn';

const GLOBALS = new Set((`
window document console Math JSON Object Array String Number Boolean Date Map Set
WeakMap WeakSet Promise Symbol RegExp Error TypeError RangeError ReferenceError
SyntaxError parseInt parseFloat isNaN isFinite setTimeout clearTimeout setInterval
clearInterval requestAnimationFrame cancelAnimationFrame requestIdleCallback
localStorage sessionStorage navigator location performance fetch Image Audio
Float32Array Float64Array Int8Array Int16Array Int32Array Uint8Array
Uint8ClampedArray Uint16Array Uint32Array BigInt64Array ArrayBuffer
SharedArrayBuffer DataView globalThis undefined NaN Infinity structuredClone URL
URLSearchParams Blob File FileReader TextEncoder TextDecoder CustomEvent Event
KeyboardEvent PointerEvent MouseEvent TouchEvent WheelEvent ResizeObserver
MutationObserver IntersectionObserver OffscreenCanvas ImageData Path2D DOMMatrix
DOMPoint crypto alert confirm prompt matchMedia getComputedStyle screen history
CSS Worker MessageChannel BroadcastChannel indexedDB caches queueMicrotask
reportError atob btoa encodeURIComponent decodeURIComponent encodeURI decodeURI
FormData Response Request Headers AbortController
CompressionStream DecompressionStream ReadableStream WritableStream TransformStream
arguments process Reflect Proxy BigInt Intl escape unescape FontFace
AbortController Response Request Headers HTMLElement HTMLCanvasElement Node
Element Text DocumentFragment XMLHttpRequest DOMParser CanvasRenderingContext2D
Function eval postMessage innerWidth innerHeight devicePixelRatio scrollX scrollY
outerWidth outerHeight visualViewport speechSynthesis SpeechSynthesisUtterance
WebGLRenderingContext WebGL2RenderingContext createImageBitmap ImageBitmap
Notification
`).trim().split(/\s+/));

// `typeof X !== 'undefined'` is a guard on a name that may not exist. It cannot
// throw, so it is not a lost import. am_debug.js does this on purpose with
// DEBUG_STATE. The check below detects the GUARD, not the name, so a genuine
// unguarded use of the same name is still reported.
const guarded = (src, name) =>
  new RegExp(`typeof\\s+${name}\\s*[!=]==?\\s*['"]undefined['"]`).test(src);

export function freeNames(file) {
  const src = readFileSync(file, 'utf8');
  let ast;
  try {
    ast = acorn.parse(src, { ecmaVersion: 2023, sourceType: 'module', locations: true });
  } catch (e) { return { err: e.message }; }

  const out = [];

  // Bind every name a pattern introduces: identifiers, object and array
  // destructuring, defaults, rest.
  const decl = (pat, s) => {
    if (!pat) return;
    switch (pat.type) {
      case 'Identifier':         s.add(pat.name); break;
      case 'ObjectPattern':      pat.properties.forEach((p) => decl(p.type === 'RestElement' ? p.argument : p.value, s)); break;
      case 'ArrayPattern':       pat.elements.forEach((e) => e && decl(e, s)); break;
      case 'AssignmentPattern':  decl(pat.left, s); break;
      case 'RestElement':        decl(pat.argument, s); break;
    }
  };

  // HOIST every declaration reachable inside this scope WITHOUT descending into
  // a nested function. This is what makes `foo()` legal above `const foo = ...`
  // when the call is deferred — three false positives came from getting this
  // wrong, and every one of them was correct code.
  const hoist = (nodes, s) => {
    const stack = [...nodes];
    while (stack.length) {
      const n = stack.pop();
      if (!n || typeof n !== 'object') continue;
      const t = n.type;
      if (t === 'FunctionDeclaration') { if (n.id) s.add(n.id.name); continue; }
      if (t === 'FunctionExpression' || t === 'ArrowFunctionExpression') continue;
      if (t === 'ClassDeclaration')    { if (n.id) s.add(n.id.name); continue; }
      if (t === 'ImportDeclaration')   { n.specifiers.forEach((x) => s.add(x.local.name)); continue; }
      if (t === 'VariableDeclaration') { n.declarations.forEach((d) => decl(d.id, s)); continue; }
      for (const k in n) {
        if (k === 'loc' || k === 'start' || k === 'end' || k === 'type') continue;
        const v = n[k];
        if (Array.isArray(v)) v.forEach((c) => c && typeof c === 'object' && stack.push(c));
        else if (v && typeof v === 'object' && v.type) stack.push(v);
      }
    }
  };

  const scan = (n, chain) => {
    if (!n || typeof n !== 'object') return;
    const t = n.type;

    if (t === 'FunctionDeclaration' || t === 'FunctionExpression' || t === 'ArrowFunctionExpression') {
      const s = new Set();
      n.params.forEach((p) => decl(p, s));
      if (n.id) s.add(n.id.name);
      s.add('arguments'); s.add('this');
      const body = n.body.type === 'BlockStatement' ? n.body.body : [n.body];
      hoist(body, s);
      const c = [...chain, s];
      n.params.forEach((p) => p.type === 'AssignmentPattern' && scan(p.right, c));
      body.forEach((x) => scan(x, c));
      return;
    }
    // An import binds; a RE-export names a binding in another module entirely.
    if (t === 'ImportDeclaration') return;
    if (t === 'ExportNamedDeclaration' && n.source) return;
    if (t === 'ExportSpecifier' || t === 'ExportAllDeclaration') return;

    if (t === 'CatchClause') {
      const s = new Set(); decl(n.param, s); hoist(n.body.body, s);
      const c = [...chain, s]; n.body.body.forEach((x) => scan(x, c)); return;
    }
    if (t === 'BlockStatement') {
      const s = new Set(); hoist(n.body, s);
      const c = [...chain, s]; n.body.forEach((x) => scan(x, c)); return;
    }
    if (t === 'ForStatement' || t === 'ForInStatement' || t === 'ForOfStatement') {
      const s = new Set();
      ['init', 'left'].forEach((k) => n[k] && hoist([n[k]], s));
      const c = [...chain, s];
      ['init', 'left', 'test', 'update', 'right'].forEach((k) => n[k] && scan(n[k], c));
      if (n.body) scan(n.body, c);
      return;
    }
    // A property NAME is not a read. `x.state` and `{ state: 1 }` bind nothing.
    if (t === 'MemberExpression')  { scan(n.object, chain); if (n.computed) scan(n.property, chain); return; }
    if (t === 'Property')          { if (n.computed) scan(n.key, chain); scan(n.value, chain); return; }
    if (t === 'MethodDefinition' || t === 'PropertyDefinition') {
      if (n.computed) scan(n.key, chain); scan(n.value, chain); return;
    }
    if (t === 'LabeledStatement')  { scan(n.body, chain); return; }
    if (t === 'BreakStatement' || t === 'ContinueStatement') return;

    if (t === 'Identifier') {
      if (!chain.some((s) => s.has(n.name)) && !GLOBALS.has(n.name) && !guarded(src, n.name)) {
        out.push({ name: n.name, line: n.loc.start.line });
      }
      return;
    }

    for (const k in n) {
      if (k === 'loc' || k === 'start' || k === 'end' || k === 'type') continue;
      const v = n[k];
      if (Array.isArray(v)) v.forEach((c) => scan(c, chain));
      else if (v && typeof v === 'object' && v.type) scan(v, chain);
    }
  };

  const root = new Set();
  hoist(ast.body, root);
  ast.body.forEach((n) => scan(n, [root]));
  return { out };
}

