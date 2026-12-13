#!/usr/bin/env node
// check-boot-steps.mjs — the veil's denominator must equal the veil's numerator's ceiling.
//
// mn_boot.js declares WORLD_STEPS / BUTTON_STEPS / FINISH_STEPS by hand. The
// three phase files call BootVeil.step() by hand. Nothing at runtime compares
// them: too high and the bar rests short of 100 until done() snaps it, too low
// and step() saturates so the last phases move nothing. Both are visible on a
// device and invisible in Node, which is exactly the kind of drift a gate is
// for.
//
// ru_06 — THIS GATE MUST NOT SHARE THE BUG IT CHECKS. It reads both sides as
// TEXT and imports neither, so it cannot inherit a miscount from the module it
// is judging.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const PHASES = [
  ['WORLD_STEPS', 'js/main/boot/bt_world.js'],
  ['BUTTON_STEPS', 'js/main/boot/bt_buttons.js'],
  ['FINISH_STEPS', 'js/main/boot/bt_finish.js'],
];

const boot = read('js/main/mn_boot.js');
let pass = 0;
let fail = 0;

console.log('\n  check-boot-steps — declared vs called\n');

for (const [name, file] of PHASES) {
  const m = boot.match(new RegExp(`const\\s+${name}\\s*=\\s*(\\d+)`));
  if (!m) {
    console.log(`  FAIL  ${name} is not declared in js/main/mn_boot.js`);
    fail++;
    continue;
  }
  const declared = Number(m[1]);
  const src = read(file);
  const called = (src.match(/BootVeil\.step\(/g) || []).length;

  if (declared === called) {
    console.log(`  PASS  ${name.padEnd(13)} ${String(declared).padStart(2)} = ${called} call(s) in ${file}`);
    pass++;
  } else {
    console.log(`  FAIL  ${name.padEnd(13)} declares ${declared} but ${file} calls step() ${called} time(s)`);
    fail++;
  }
}

// the sum must also be what declare() is handed
const sum = PHASES.reduce((n, [name]) => {
  const m = boot.match(new RegExp(`const\\s+${name}\\s*=\\s*(\\d+)`));
  return n + (m ? Number(m[1]) : 0);
}, 0);

if (/BootVeil\.declare\(\s*WORLD_STEPS\s*\+\s*BUTTON_STEPS\s*\+\s*FINISH_STEPS\s*\)/.test(boot)) {
  console.log(`  PASS  declare() is the sum of the three constants (${sum})`);
  pass++;
} else {
  console.log('  FAIL  declare() does not read WORLD_STEPS + BUTTON_STEPS + FINISH_STEPS');
  fail++;
}

// one producer, never two — co_version owns the left corner, mn_veil the right
const owners = [
  ['gg-veil-pct', 'js/main/mn_veil.js'],
  ['gg-veil-build', 'js/core/co_version.js'],
];
for (const [id, owner] of owners) {
  const hits = [];
  for (const f of [
    'js/main/mn_veil.js',
    'js/core/co_version.js',
    'js/boot/bo_paster.js',
  ]) {
    if (read(f).includes(id)) hits.push(f);
  }
  if (hits.length === 1 && hits[0] === owner) {
    console.log(`  PASS  #${id.padEnd(13)} has exactly one writer — ${owner}`);
    pass++;
  } else {
    console.log(`  FAIL  #${id} is written by ${hits.length}: ${hits.join(', ')}`);
    fail++;
  }
}

console.log(`\n  ${pass} PASS / ${fail} FAIL`);
console.log('  proves the count is consistent and each corner has one producer.');
console.log('  does NOT prove the steps are equal cost — read BootVeil.report() on the device.\n');

process.exit(fail ? 1 : 0);
