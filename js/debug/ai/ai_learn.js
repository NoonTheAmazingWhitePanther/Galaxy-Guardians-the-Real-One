// → ai_learn.md#file
// @role: LEARN — the tutorial that lives inside the console. Every command, one worked example each,
// in whichever voice the reader wants. The alpha's documentation, and it cannot go stale in silence

import { VERBS, _pad } from './ai_util.js';
import { AI_EXAMPLES } from './learn/ma_ai-examples.js';
import { AI_VOICES, voiceList, voiceRender } from './learn/ma_ai-voices.js';

const LS_VOICE = 'gg-ai-learn-voice';

export const learn = {

  // → ai_learn.md#voice-now
  // ru_11: this key is an ADDRESS. Renaming it silently forgets the reader's
  // chosen voice with no error and every gate green.
  _learnVoice() {
    try { const v = localStorage.getItem(LS_VOICE); if (v && AI_VOICES[v]) return v; } catch (_) {}
    return 'plain';
  },

  _learnSetVoice(v) {
    try { localStorage.setItem(LS_VOICE, v); } catch (_) {}
  },

  // → ai_learn.md#cmd-learn
  //   learn                 the index — every verb, whether it has an example
  //   learn <verb>          every example for one verb, in the current voice
  //   learn voice           list the voices
  //   learn voice <name>    change voice, and remember it
  //   learn all             the whole tutorial, one block, copyable
  cmd_learn(a) {
    const sub = (a[0] || '').toLowerCase();

    if (sub === 'voice') {
      const want = (a[1] || '').toLowerCase();
      if (!want) {
        return this._report('LEARN · VOICES', [
          ...voiceList().map(v => '  ' + _pad(v.key, 12) + v.name + (v.key === this._learnVoice() ? '   ← current' : '')),
          '',
          'learn voice <name>   — changes who is explaining, never what is typed.',
          'The command lines are identical in every voice. If they were not, one',
          'voice would be teaching something that does not run.',
        ].join('\n'));
      }
      if (!AI_VOICES[want]) return this._say(`no voice "${want}" — try \`learn voice\``, 'bad');
      this._learnSetVoice(want);
      return this._say(`${AI_VOICES[want].hi}  (voice: ${AI_VOICES[want].name})`, 'good');
    }

    if (sub === 'all') return this._learnAll();
    if (sub) return this._learnVerb(sub);
    return this._learnIndex();
  },

  // → ai_learn.md#index
  // THE INDEX NAMES THE GAPS. A verb with no example is printed as a gap, not
  // quietly omitted — an index that lists only what is documented reports a
  // complete tutorial no matter how little of it exists.
  _learnIndex() {
    const have = new Set(AI_EXAMPLES.map(e => e.verb));
    const gaps = VERBS.filter(v => !have.has(v.name)).map(v => v.name);
    const v = AI_VOICES[this._learnVoice()];
    return this._report('LEARN', [
      v.hi,
      '',
      `${VERBS.length} commands · ${AI_EXAMPLES.length} worked examples · voice: ${v.name}`,
      '',
      ...VERBS.map(x => '  ' + _pad(x.name, 12) + _pad(have.has(x.name) ? `${AI_EXAMPLES.filter(e => e.verb === x.name).length} ex` : 'NO EXAMPLE', 12) + x.use),
      '',
      gaps.length ? `${gaps.length} command(s) have NO example: ${gaps.join(', ')}` : 'every command has at least one example',
      '',
      'learn <command>   the examples for one   ·   learn voice   who explains   ·   learn all   everything',
    ].join('\n'));
  },

  // → ai_learn.md#verb
  _learnVerb(name) {
    const spec = VERBS.find(v => v.name === name || v.key === name);
    if (!spec) return this._say(`no command "${name}" — \`learn\` lists them all`, 'bad');
    const mine = AI_EXAMPLES.filter(e => e.verb === spec.name);
    const voice = this._learnVoice();
    const v = AI_VOICES[voice];

    const L = [v.hi, '', `${spec.name}   ${spec.use}`, '', spec.desc, ''];
    if (!mine.length) {
      L.push(`${v.warn} this command has NO worked example yet.`);
      L.push('The line above is its declared shape, which is not the same as a');
      L.push('demonstration somebody ran. Treat it as untested documentation.');
    } else {
      for (const ex of mine) { L.push(voiceRender(voice, ex)); L.push(''); }
      L.push(v.go);
    }
    return this._report(`LEARN · ${spec.name.toUpperCase()}`, L.join('\n'));
  },

  // → ai_learn.md#all
  // ONE BLOCK, COPYABLE, AND THE SAME TEXT THE WIKI IS BUILT FROM. gen-wiki.mjs
  // reads the same two files this does, so the document on disk and the tutorial
  // in the console cannot disagree — ru_08 across a file boundary.
  _learnAll() {
    const voice = this._learnVoice();
    const v = AI_VOICES[voice];
    const L = [`SYANIN · every command · voice: ${v.name}`, ''];
    for (const spec of VERBS) {
      const mine = AI_EXAMPLES.filter(e => e.verb === spec.name);
      L.push(`── ${spec.name} ${'─'.repeat(Math.max(0, 40 - spec.name.length))}`);
      L.push(`   ${spec.use}`);
      L.push(`   ${spec.desc}`);
      for (const ex of mine) L.push(voiceRender(voice, ex));
      if (!mine.length) L.push(`   ${v.warn} no worked example`);
      L.push('');
    }
    return this._report('LEARN · ALL', L.join('\n'));
  },
};
