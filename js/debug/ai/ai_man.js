// → ai_man.md#file
// @role: THE MAN LOCK, in the console — the tick and the ledger for the gate that lives in gv_overrides.js setMachine(). Two commands and one obvious button, because a safety gate you have to go looking for is not a safety gate
import { ManualOverrides } from '../../core/co_governor.js';

export const man = {
  cmd_man(a) {
    const sub = String(a[0] || '').toLowerCase();

    if (sub === 'on' || sub === 'open')   ManualOverrides.manSet(true, 'console');
    if (sub === 'off' || sub === 'lock')  ManualOverrides.manSet(false, 'console');
    if (sub && !['on', 'open', 'off', 'lock', 'log'].includes(sub)) {
      return this._say('usage: man [on|off|log] — no argument reads it', 'bad');
    }

    const r = ManualOverrides.manReport();
    const rows = [
      `state    ${r.open ? 'OPEN \u2014 automation may KEEP what it finds' : 'LOCKED \u2014 nothing automatic survives the run'}`,
      `refused  ${r.refused} promotion(s) blocked since boot`,
      `logged   ${r.writes.length} machine write(s) while open`,
      '',
      'The lock gates what SURVIVES a run, not the write itself \u2014 measurement',
      'borrows knobs and gives them back, and locking that would have made every',
      'A/B, curve and benchmark silently measure the same setting twice.',
      '',
      'Your own hand is never gated. `knob x 1` always works.',
    ];

    if (sub === 'log') {
      rows.push('');
      if (!r.writes.length) rows.push('(nothing written by automation yet)');
      for (const w of r.writes.slice(-20)) {
        rows.push(`  ${w.who.padEnd(12)} ${w.key} ${w.from} \u2192 ${w.to}`);
      }
    } else if (r.refused && !r.open) {
      // → ai_man.md#cmd-man
      rows.push('');
      rows.push(`\u26a0 ${r.refused} write(s) were refused. Something is trying to tune.`);
      rows.push('  `man on` to allow it, `man log` afterwards to see what it did.');
    }

    this._report('MAN', rows.join('\n'));
  },
};

export default man;
