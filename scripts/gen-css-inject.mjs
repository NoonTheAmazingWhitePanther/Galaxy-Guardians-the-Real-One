#!/usr/bin/env node
// @role: THE WIDGET INJECTION BUILD — writes each css/widgets part back into the JS literal that ships it. Authority moves to the file; the runtime does not move at all, because a fetch would turn a synchronous injection into an async one and flash the console overlay unstyled on a slow read

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const OPEN = '/* @gg-stamp', CLOSE = '@gg-stamp */';

// ONE SHAPE FOR ALL FOUR. mb_mount built its sheet by concatenating quoted
// fragments; rewriting it as a template literal is a source change and not a
// behaviour one, and it means the lift pattern below is a single expression
// instead of four dialects. A second dialect is a second thing to keep true.
const PAIRS = [
  { css: 'css/widgets/console-view.css',       js: 'js/debug/console-view/cv_util.js',
    head: 'export const CSS = ' },
  { css: 'css/widgets/memos.css',              js: 'js/debug/de_memos.js',
    head: 's.textContent = ' },
  { css: 'css/widgets/gui-mode-keyframes.css', js: 'js/ui/maps/gui-mode/gm_keyframes.js',
    head: 'const KEYFRAMES_CSS = ' },
  { css: 'css/widgets/menubar.css',            js: 'js/ui/maps/menubar/mb_mount.js',
    head: 's.textContent =' },
];

// THE ASSIGNMENT IS FOUND BY ITS HEAD AND ENDS AT THE FIRST `;` THAT CLOSES IT.
// Both the template-literal form and the concatenated-quotes form are matched,
// so this script can run on a file it has already rewritten — it must be
// idempotent or the second close of a session corrupts what the first wrote.
const TAIL = /^\s*(?:`[\s\S]*?`|(?:'(?:[^'\\]|\\.)*'\s*\+?\s*)+)\s*;/;

// CSS THAT WOULD BREAK OUT OF A TEMPLATE LITERAL IS A HARD STOP, not an escape.
// None of the four contains a backtick, a backslash or a ${ today. If one ever
// does, silently escaping it would put a difference between the file and the
// literal that check-css-extracted then has to un-escape to compare — so the
// build refuses instead and the pair stays honest.
function guard(rel, body) {
  const bad = [];
  if (body.includes('`'))  bad.push('a backtick');
  if (body.includes('\\')) bad.push('a backslash');
  if (body.includes('${')) bad.push('a ${ interpolation');
  if (bad.length) {
    console.error(`REFUSED — ${rel} contains ${bad.join(' and ')}, which cannot cross into a template literal unchanged.`);
    process.exit(1);
  }
  return body;
}

function stripStamp(rel, text) {
  if (!text.startsWith(OPEN)) { console.error(`${rel} does not open with a stamp block`); process.exit(1); }
  const e = text.indexOf(CLOSE);
  if (e < 0) { console.error(`${rel} stamp block is never closed`); process.exit(1); }
  return text.slice(e + CLOSE.length + 1);
}

let wrote = 0, same = 0;

for (const p of PAIRS) {
  const cssPath = join(ROOT, p.css), jsPath = join(ROOT, p.js);
  if (!existsSync(cssPath)) { console.error(`missing ${p.css}`); process.exit(1); }
  if (!existsSync(jsPath))  { console.error(`missing ${p.js}`);  process.exit(1); }

  const body = guard(p.css, stripStamp(p.css, readFileSync(cssPath, 'utf8')));
  const src  = readFileSync(jsPath, 'utf8');

  const at = src.indexOf(p.head);
  if (at < 0) { console.error(`${p.js} no longer contains "${p.head}" — the injection target moved`); process.exit(1); }
  const rest = src.slice(at + p.head.length);
  const m = rest.match(TAIL);
  if (!m) { console.error(`${p.js} — could not find the end of the assignment after "${p.head}"`); process.exit(1); }

  // THE LEADING NEWLINE IS PART OF THE SHAPE, not part of the CSS. Every one of
  // these opened with a newline after the backtick and the extracted files were
  // written without it, so it is put back here rather than stored in the file
  // where it would read as a blank first rule.
  // The head is trimmed and one space re-added, so all four land in the same
  // shape no matter how the original spaced its assignment.
  const out = src.slice(0, at) + p.head.trimEnd() + ' `\n' + body + '`;' + rest.slice(m[0].length);

  if (out === src) { same++; console.log(`unchanged  ${p.js}`); continue; }
  writeFileSync(jsPath, out);
  wrote++;
  console.log(`injected   ${p.js}  <- ${p.css}  (${body.length} chars)`);
}

console.log(`\n${wrote} rewritten, ${same} already current.`);
console.log('The JS still ships the bytes at runtime. css/widgets/ is now where they are EDITED.');
console.log('Run scripts/check-css-extracted.mjs to prove the pair still agrees.');
