// → ai_templates.md#file
// @role: THE MORE BUTTON — pick tests, queue them, run them, share them. A queue is the chosen scripts concatenated into the SAME _runList a pasted plan uses: no second runner, no special path, and STOP still works

import { SECTIONS, TEMPLATE, TEMPLATES, queueMinutes } from '../maps/ma_ai-templates.js';

// → ai_templates.md#rest-after-min
const REST_AFTER_MIN = 10;
const REST_SEC = 120;

const _uniq = (arr) => [...new Set(arr)];

export const templates = {

  _queue: [],           // → ai_templates.md#templates

  async cmd_template(a) {
    const sub = (a[0] || '').toLowerCase();
    const arg = (a[1] || '').toLowerCase();

    if (!sub)             return this._tplList();
    if (sub === 'queue')  return this._tplQueue();
    if (sub === 'clear')  { this._queue = []; return this._say('queue cleared'); }
    if (sub === 'run')    return this._tplRun();
    if (sub === 'add')    return this._tplAdd(arg);
    if (TEMPLATE[sub])    return this._tplShow(TEMPLATE[sub]);
    return this._say(`no such template: ${sub}. Type \`template\` for the list.`, 'bad');
  },

  _tplList() {
    const L = [];
    for (const [section, list] of Object.entries(SECTIONS)) {
      L.push(`\u2500\u2500 ${section} \u2500\u2500`);
      for (const t of list) {
        L.push(`  ${t.glyph} ${t.title}   [${t.id}]  ~${t.minutes}min` +
               `  ${t.eye.length} eye`);
        L.push(`      ${t.blurb}`);
      }
      L.push('');
    }
    L.push(`${TEMPLATES.length} templates \u00b7 add with \`template add <id>\`, ` +
           `then \`template run\`. Or tap MORE.`);
    this._report('TEST TEMPLATES', L.join('\n'));
  },

  _tplShow(t) {
    const L = [
      `${t.glyph} ${t.title}   [${t.id}]   ~${t.minutes} min   section ${t.section}`,
      '', t.blurb, '',
      'NEEDS \u2014 preconditions. Ignore one and the numbers describe a different engine:',
      ...t.needs.map((n, i) => `  ${i + 1}. ${n}`),
      '',
      'EYE \u2014 no command decides these. A human or the overseer answers them:',
      ...t.eye.map((n, i) => `  ${i + 1}. ${n}`),
      '', 'SCRIPT:',
      ...t.script.map(l => '  \u203a ' + l),
    ];
    this._report(`TEMPLATE ${t.id}`, L.join('\n'));
  },

  _tplAdd(id) {
    const t = TEMPLATE[id];
    if (!t) return this._say(`no such template: ${id || '(none)'}`, 'bad');
    this._queue.push(id);
    this._say(`+ ${t.title}  \u00b7 queue is ${this._queue.length} ` +
              `(~${queueMinutes(this._queue)} min)`, 'good');
    this._paintMore?.();
  },

  _tplQueue() {
    if (!this._queue.length) return this._say('queue is empty \u2014 tap MORE or `template add <id>`');
    const mins = queueMinutes(this._queue);
    const L = this._queue.map((id, i) => {
      const t = TEMPLATE[id];
      return `${String(i + 1).padStart(2)}. ${t.glyph} ${t.title}  ~${t.minutes}min`;
    });
    if (mins > REST_AFTER_MIN) {
      L.push('', `\u2744 ${REST_SEC}s of rest will be inserted between templates \u2014 this ` +
                 `run is ${mins} min and heat is the binding budget on this hardware.`);
    }
    L.push('', `TOTAL ~${mins} min plus rests. \`template run\` to start.`);
    this._report(`QUEUE \u2014 ${this._queue.length} template(s)`, L.join('\n'));
  },

  async _tplRun() {
    if (!this._queue.length) return this._say('queue is empty', 'bad');
    if (this._busy) return this._say('a measurement is already running', 'bad');

    const chosen = this._queue.map(id => TEMPLATE[id]).filter(Boolean);
    const mins = queueMinutes(this._queue);
    const cool = mins > REST_AFTER_MIN;

    // → ai_templates.md#tplrun
    const needs = _uniq(chosen.flatMap(t => t.needs));
    this._report('BEFORE THIS RUN \u2014 preconditions',
      needs.map((n, i) => `${i + 1}. ${n}`).join('\n') +
      `\n\n${chosen.length} template(s), ~${mins} min` +
      (cool ? ` plus ${chosen.length - 1} \u00d7 ${REST_SEC}s rest` : '') +
      '\n\nA reading quoted without its conditions is not a reading.');

    const lines = chosen.reduce((a, t) => a + t.script.length, 0);
    this._say(`\u25b6 ${chosen.length} template(s) \u00b7 ${lines} lines \u00b7 ~${mins} min`, 'good');

    for (let i = 0; i < chosen.length; i++) {
      const t = chosen[i];
      if (this._stopped) { this._say('\u25a0 queue stopped \u2014 remaining templates skipped', 'bad'); break; }
      this._say(`\u2500\u2500 ${i + 1}/${chosen.length}  ${t.glyph} ${t.title} \u2500\u2500`, 'good');
      const mark = this._log?.innerText?.length || 0;
      const t0 = Date.now();
      await this._runList(t.script);
      const secs = Math.round((Date.now() - t0) / 1000);
      const bytes = Math.max(0, (this._log?.innerText?.length || 0) - mark);
      this._hiRecord?.(t, secs, bytes);
      if (cool && i < chosen.length - 1) await this._runList([`rest ${REST_SEC}`, 'floor 4 30']);
    }
    await this._runList(['share brief']);

    const eyes = chosen.flatMap(t => t.eye.map(e => `[${t.id}] ${e}`));
    this._report('OPEN QUESTIONS \u2014 no command decided these',
      eyes.map((e, i) => `${i + 1}. ${e}`).join('\n') +
      '\n\nAnswer these beside the numbers when you share, or they are the ' +
      'part of the run nobody checked. When the overseer layer lands it ' +
      'answers them from a screenshot and this block does not change.');

    this._queue = [];
    this._paintMore?.();
  },

  _moreSheet() {
    const wrap = document.createElement('div');
    wrap.className = 'gg-win__scrim gg-win__scrim--dock';
    const card = document.createElement('div');
    card.className = 'gg-win gg-win--dock';

    const head = document.createElement('div');
    head.className = 'gg-win__bar gg-win__bar--still';
    head.textContent = '\uD83E\uDDEA TEST TEMPLATES';
    card.appendChild(head);

    const body = document.createElement('div');
    body.className = 'gg-win__scroll gg-win__scroll--pad';
    const picked = new Set(this._queue);

    const total = document.createElement('div');
    const paintTotal = () => {
      const ids = [...picked];
      total.textContent = ids.length
        ? `${ids.length} chosen \u00b7 ~${queueMinutes(ids)} min` +
          (queueMinutes(ids) > REST_AFTER_MIN ? ' + rests' : '')
        : 'nothing chosen';
    };

    for (const [section, list] of Object.entries(SECTIONS)) {
      const h = document.createElement('div');
      h.className = 'gg-win__group';
      h.textContent = section;
      body.appendChild(h);

      for (const t of list) {
        const row = document.createElement('div');
        row.className = 'gg-win__pick';
        const mark = document.createElement('b');
        mark.className = 'gg-win__mark';
        const txt = document.createElement('div');
        txt.className = 'gg-win__picktext';
        txt.innerHTML =
          `<div>${t.glyph} ${t.title}</div>` +
          `<div class="gg-win__picksub">~${t.minutes}min \u00b7 ` +
          `${t.needs.length} needs \u00b7 ${t.eye.length} eye</div>` +
          `<div class="gg-win__pickblurb">${t.blurb}</div>`;
        row.appendChild(mark); row.appendChild(txt);

        const paint = () => {
          const on = picked.has(t.id);
          mark.textContent = on ? '\u25c9' : '\u25cb';
          row.className = on ? 'gg-win__pick gg-win__pick--on' : 'gg-win__pick';
        };
        row.addEventListener('click', () => {
          if (picked.has(t.id)) picked.delete(t.id); else picked.add(t.id);
          paint(); paintTotal();
        });
        paint();
        body.appendChild(row);
      }
    }
    card.appendChild(body);

    const foot = document.createElement('div');
    foot.className = 'gg-win__foot';
    total.className = 'gg-win__tally';
    paintTotal();
    const mk = (label, primary) => {
      const b = document.createElement('b');
      b.textContent = label;
      b.className = primary ? 'gg-win__btn gg-win__btn--primary' : 'gg-win__btn gg-win__btn--ghost';
      return b;
    };
    const close = mk('CLOSE', false), run = mk('RUN', true);
    foot.appendChild(total); foot.appendChild(close); foot.appendChild(run);
    card.appendChild(foot);
    wrap.appendChild(card);
    document.body.appendChild(wrap);

    const commit = () => { this._queue = [...picked]; this._paintMore?.(); };
    close.addEventListener('click', () => { commit(); wrap.remove(); this._tplQueue(); });
    run.addEventListener('click', () => {
      commit(); wrap.remove();
      if (this._queue.length) this._tplRun();
      else this._say('nothing chosen', 'bad');
    });
    wrap.addEventListener('click', (e) => { if (e.target === wrap) { commit(); wrap.remove(); } });
  },

  _moreTap() { this._moreSheet(); },

  _paintMore() {
    const b = this._moreBtn;
    if (!b) return;
    const n = this._queue.length;
    b.textContent = n ? `MORE \u00b7 ${n}` : 'MORE';
    // A CLASS AND NOT THREE INLINE WRITES. ai_shell's mkBtn already gave this
    // .gg-win__btn; staged is the same lit state every primary action uses.
    b.classList.toggle('gg-win__btn--primary', n > 0);
    b.title = n ? `${n} template(s) staged \u00b7 ~${queueMinutes(this._queue)} min`
                : 'Pick test templates by section';
  },
};

export default templates;
