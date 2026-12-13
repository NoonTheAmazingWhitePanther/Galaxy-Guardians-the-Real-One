// gen-clip-scripts.mjs — turn the repository's own mistakes into shot lists.
//
// ═══ THE IDEA (Noon, 2026-08-06) ══════════════════════════════════════════
//
//   "Best of the best is clips of explanation of the sessions. Making it much
//    more easy to learn and understand the learning process and the rising
//    learning curve."
//
// He is right, and the reason he is right is that THE SCRIPTS ALREADY EXIST.
//
// This repository has 25 thought files. Every one of them was written at the
// moment something believed turned out to be false. That is not a blog. That
// is a natural 60-second unit: a belief, a break, and a law — the exact three
// beats a short-form clip needs, already written, already true, already with
// the real numbers in them.
//
// Nobody has to invent the content. It has been accumulating for months as a
// by-product of working honestly. This script just cuts it.
//
// ═══ WHY A GENERATOR AND NOT A WRITING SESSION ════════════════════════════
//
// Because 25 clips written by hand is a project, and 25 clips generated from
// the source of truth is a command that stays correct as the source changes.
// Same argument as gen-brain, gen-stamp, gen-index: THE DOCUMENT IS A VIEW OF
// THE REPO, NOT A COPY OF IT. A hand-written clip goes stale the day the law
// it quotes is revised, and nobody notices for a year.
//
// It emits DRAFTS. A human writes the final voiceover — the point is that the
// human starts from the true numbers instead of from a blank page.
//
//   node scripts/gen-clip-scripts.mjs [--write]
//
// Without --write it prints what it would do. Output: Series/clips/
import { readFileSync, readdirSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const WRITE = process.argv.includes('--write');
const SRC = 'docs/thoughts';
const OUT = 'Series/clips';

// Lines shouting in capitals are where this project puts its laws. That is a
// real convention in these files, not a guess — rules.md, the todo sections
// and every thought file use it the same way, so it is a reliable extractor.
const isLaw = (l) => {
  const t = l.replace(/[*_`>#|]/g, '').trim();
  if (t.length < 25 || t.length > 160) return false;
  const letters = t.replace(/[^A-Za-z]/g, '');
  if (letters.length < 18) return false;
  const caps = t.replace(/[^A-Z]/g, '').length;
  return caps / letters.length > 0.75;
};

// Measured quantities. The whole format rests on these being real, so the
// pattern is deliberately narrow — units this project actually reports in.
const NUM = /\b\d[\d,.]*\s?(?:ms|µs|us|fps|Hz|%|×|x|kB|MB|B\b|bodies|particles|lines|files)\b/g;

const files = readdirSync(SRC)
  .filter(f => f.endsWith('.md') && !/^th_(index|readme)\./.test(f));

const clips = [];

for (const f of files) {
  const raw = readFileSync(join(SRC, f), 'utf8');
  const lines = raw.split('\n');

  const title = (lines.find(l => l.startsWith('# ')) || f)
    .replace(/^#\s*/, '').replace(/^th_/, '').replace(/[-_]/g, ' ').trim();

  const stamp = (raw.match(/\*written ([^*]+)\*/) || [])[1] || 'undated';

  // THE HOOK is the first real sentence. In these files that is almost always
  // the confession — "I reported a test as passing three times. It failed
  // forty percent of the runs." Nobody writes a better cold open than that.
  const hook = lines
    .filter(l => l.trim() && !l.startsWith('#') && !l.startsWith('*') && !l.startsWith('---'))
    .slice(0, 2).join(' ').replace(/\*\*/g, '').trim().slice(0, 240);

  const laws = lines.filter(isLaw).map(l => l.replace(/[*_`>#|]/g, '').trim());
  const nums = [...new Set((raw.match(NUM) || []))].slice(0, 8);

  clips.push({ f, title, stamp, hook, laws, nums, words: raw.split(/\s+/).length });
}

clips.sort((a, b) => b.nums.length - a.nums.length);

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);

const clipDoc = (c, i) => `# CLIP ${String(i + 1).padStart(2, '0')} · ${c.title}

*source: \`${SRC}/${c.f}\` · ${c.stamp} · DRAFT, cut by \`gen-clip-scripts.mjs\`*

**Target: 45–75 seconds.** Vertical. The engine is the only footage.

---

## 0:00 · HOOK — say the embarrassing thing first

> ${c.hook || '(no hook extracted — read the source and write one)'}

**Do not soften this line.** The confession IS the hook. A clip that opens by
explaining what a render pulse is has already lost; a clip that opens with
*"I reported this test as passing three times and it failed forty percent of
the runs"* has the viewer for the full sixty.

## 0:08 · THE BELIEF — what was true until it wasn't

Show the number on screen while it is still believed. Screen-record the actual
console printing it. **No motion graphics.** The ugly real console at 13fps is
more convincing than anything designed, because it obviously was not designed.

${c.nums.length
  ? 'Real quantities available from the source:\n\n' + c.nums.map(n => `- \`${n}\``).join('\n')
  : '_No measured quantities found in the source — check whether this one is a clip at all._'}

## 0:25 · THE BREAK — and it is never the obvious cause

The turn. In this repository the reason is almost always structural rather than
dramatic: the x-axis moved, the device was warm, the check shared the bug, the
default was the one thing a working knob and a missing knob share.

**That is the teaching moment and it is why these clips are worth making.**
Anyone can post a benchmark. Almost nobody posts the benchmark that was wrong
and the reason it fooled a careful person.

## 0:45 · THE LAW — one card, white on black, hold 3 seconds

${c.laws.length
  ? c.laws.slice(0, 3).map(l => `> **${l}**`).join('\n\n')
  : '> _(no law line in caps found — write one, or this clip has no ending)_'}

## 0:55 · THE CARD

    Built on a $100 phone.
    Open source. GPL-v3.
    THE DEFERRAL MACHINE — coming soon.
    (Phill Warrel does not appear in this clip. He appears in all of them.)

---

## SHOT LIST

| t | what is on screen |
|---|---|
| 0:00 | cracked phone, engine running, hands. no cuts. |
| 0:08 | screen recording: the console printing the believed number |
| 0:25 | the same command run again, producing a different answer |
| 0:45 | black card, the law, white text |
| 0:55 | end card + repo link |

**Voiceover rule:** read the source file almost verbatim. It was written by
someone who had just been wrong, and that voice cannot be faked in a rewrite.
`;

const index = `# Series/clips — the session explainers

*generated by \`scripts/gen-clip-scripts.mjs\`. Do not hand-edit; edit the
thought files and regenerate, or the clip and the law drift apart.*

**${clips.length} clips drafted from ${clips.length} thought files.**

Every one of these is a real mistake with real numbers, written down at the
moment it was discovered. That is the entire content advantage: **the archive
is honest because it was never meant to be marketing.**

| # | clip | measured quantities | laws | source |
|---:|---|---:|---:|---|
${clips.map((c, i) => `| ${i + 1} | ${c.title} | ${c.nums.length} | ${c.laws.length} | \`${c.f}\` |`).join('\n')}

## The order to release them in

Not chronological. **Start with the ones carrying the most measured
quantities** — those are the clips where the viewer can check the claim, and a
channel that opens with checkable claims earns the right to make unfalsifiable
ones later.

## The one rule

**Every number spoken aloud was measured on an actual phone.** If a clip needs
a number that does not exist in the repository, the clip does not get made.
That constraint is the whole brand.
`;

if (!WRITE) {
  console.log(`\n  would write ${clips.length + 1} files to ${OUT}/\n`);
  clips.slice(0, 6).forEach((c, i) =>
    console.log(`   ${String(i + 1).padStart(2)}. ${c.title}  (${c.nums.length} numbers, ${c.laws.length} laws)`));
  console.log(`\n  run with --write to emit.\n`);
} else {
  if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });
  clips.forEach((c, i) => writeFileSync(join(OUT, `cl_${String(i + 1).padStart(2, '0')}_${slug(c.title)}.md`), clipDoc(c, i)));
  writeFileSync(join(OUT, 'cl_index.md'), index);
  console.log(`\n  wrote ${clips.length} clip drafts + index to ${OUT}/\n`);
}
