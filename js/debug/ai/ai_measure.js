// → ai_measure.md#file
// @role: the console door onto the long run and the page cache. A part of
// AiConsole, assembled by the barrel. It prints an INDEX, never a body — the
// body is a page, and a page is copied, not narrated

import { CAP_MAX, CAP_MIN, Pages } from '../measure/mx_pages.js';
import { Run } from '../measure/mx_run.js';

const _kv = (a, k) => {
  const hit = a.find(s => s.startsWith(k + '='));
  return hit ? hit.slice(k.length + 1) : null;
};

export const measure = {

  // → ai_measure.md#cmd-hour
  cmd_hour(a = []) {
    if (Run.running) {
      const s = Run.status();
      return this._say(`already running \u2014 ${s.samples} samples, ${s.secondsLeft}s left. 'hour stop' ends it.`, 'bad');
    }
    if ((a[0] || '').toLowerCase() === 'stop') return this.cmd_hour_stop();

    const minutes = parseFloat(a[0]) || 60;
    const r = Run.arm({
      minutes,
      title:    _kv(a, 'title') || '',
      probe:    _kv(a, 'probe') || 'off',
      console:  _kv(a, 'console') || 'off',
      targetHz: _kv(a, 'hz'),
      floor:    _kv(a, 'floor'),
      headline: _kv(a, 'key') || 'frameMs',
      instructions: [
        `hold ${minutes} minutes, silent, emit once`,
        `probe ${_kv(a, 'probe') || 'off'}, console ${_kv(a, 'console') || 'off'}`,
        `headline ${_kv(a, 'key') || 'frameMs'}, lower wins`,
      ],
    });
    if (!r.ok) return this._say(r.why, 'bad');

    // → ai_measure.md#silence
    // THIS IS THE LAST LINE THE CONSOLE PRINTS UNTIL THE RUN ENDS. Said out
    // loud so that silence afterwards reads as the design and not as a hang.
    this._say(`armed \u00b7 ${minutes}m \u00b7 board only \u00b7 console silent until close`, 'good');
    this._say(`ends ${r.ends}`, 'dim');
  },

  cmd_hour_stop() {
    const r = Run.close('manual');
    if (!r.ok) return this._say(r.why, 'bad');
    const b = r.bake;
    this._report('RUN CLOSED', [
      b.title,
      b.subtitle,
      b.desc,
      b.stamp,
      `${b.verdict} \u2014 ${b.deltaText}  [${b.key}, lower wins]`,
      '',
      r.write.ok
        ? `${r.write.pages} page(s) in the home cache \u00b7 id ${r.write.runId}\n'mx' lists them \u00b7 'page ${r.write.runId} 1' copies one`
        : `PAGES NOT WRITTEN \u2014 ${r.write.why}`,
      r.banked?.ok ? '' : `history bank: ${r.banked?.why || 'not written'}`,
    ].filter(Boolean).join('\n'));
  },

  // → ai_measure.md#cmd-mx
  // THE INDEX ONLY. Four lines a run, no bodies — the whole point of the cache
  // is that the bodies are not in the transcript.
  cmd_mx(a = []) {
    const sub = (a[0] || '').toLowerCase();
    if (sub === 'prune') {
      const r = Pages.prune(parseInt(a[1], 10) || 12);
      return this._say(`pruned ${r.dropped}, kept ${r.kept}`, 'good');
    }
    if (sub === 'drop') {
      return this._say(Pages.drop(a[1]) ? `dropped ${a[1]}` : `no such run: ${a[1]}`, Pages.drop(a[1]) ? 'good' : 'bad');
    }
    if (sub === 'cap') {
      // → ai_measure.md#cap
      // THE SAME KNOB THE SLIDER MOVES, reachable from a recipe. A recipe that
      // set the cap by writing localStorage directly would be a second writer
      // and the slider would show a number the pages were not cut at.
      if (a[1] == null) {
        const st0 = Pages.stats;
        return this._say(`page cap ${st0.cap} chars (${CAP_MIN}\u2013${CAP_MAX})` +
          (st0.cutAt.length ? ` \u00b7 cache holds pages cut at ${st0.cutAt.join(', ')}` : ''));
      }
      const r = Pages.setCap(a[1]);
      try { this._paintCap?.(); } catch (_) {}
      return this._say(r.ok ? `page cap \u2192 ${r.cap} \u00b7 ${r.appliesTo}` : r.why, r.ok ? 'good' : 'bad');
    }
    const ix = Pages.index();
    const st = Pages.stats;
    if (!ix.length) return this._report('MEASURE CACHE', 'empty \u2014 nothing has been held to the end yet.');
    const body = ix.map(r =>
      `${r.verdict.padEnd(10)} ${r.title}\n` +
      `           ${r.subtitle}\n` +
      `           ${r.desc}\n` +
      `           ${r.stamp} \u00b7 ${r.pages}p @${r.cap || '?'} \u00b7 ${r.runId}`
    ).join('\n\n');
    this._report(`MEASURE CACHE (${st.runs} runs, ${st.pages} pages, ${st.kb}kb, cap ${st.cap})`, body);
  },

  // → ai_measure.md#cmd-page
  // ONE PAGE, WHOLE, INTO THE COPY BLOCK. It carries its own header, so what
  // lands in the paste is self-describing without the rest of the cache.
  cmd_page(a = []) {
    const runId = a[0];
    if (!runId) return this._say('page <runId> [n=1] \u2014 ids come from mx', 'bad');
    const n = Math.max(1, parseInt(a[1], 10) || 1);
    const txt = Pages.page(runId, n - 1);
    if (!txt) return this._say(`no page ${n} for ${runId}`, 'bad');
    this._report(`PAGE ${n} \u00b7 ${runId} \u00b7 ${txt.length} chars`, txt);
  },
};

export default measure;
