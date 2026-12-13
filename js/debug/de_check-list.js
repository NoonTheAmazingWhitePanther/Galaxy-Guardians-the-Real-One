// → de_check-list.md#file
// @role: THE CHECK LIST — the session's owed checks, inside the running app rather than in a .md on another screen. Switching apps on a phone means losing the running simulation, so the list came to the game

const LS_KEY = 'gg.checks.v1';

export const CheckList = {
  _root: null,
  _data: null,
  _ticks: {},
  _open: false,
  _loading: false,
  _err: null,

  // → de_check-list.md#checklist

  _load() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const o = JSON.parse(raw);
      // → de_check-list.md#load
      if (o && o.version === this._data?.version) this._ticks = o.ticks || {};
    } catch (_) { this._ticks = {}; }
  },

  _save() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ version: this._data?.version || '?', ticks: this._ticks }));
    } catch (_) {  }
  },

  async ensure() {
    if (this._data || this._loading) return;
    this._loading = true;
    try {
      const r = await fetch('./js/debug/checks/ck_run-checks.json', { cache: 'no-cache' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      this._data = await r.json();
      this._load();
    } catch (err) {
      this._err = err?.message || String(err);
      console.error('[CheckList] could not load ck_run-checks.json:', err);
    } finally { this._loading = false; }
  },

  get items() {
    const out = [];
    for (const g of (this._data?.groups || [])) {
      for (const it of (g.items || [])) out.push({ ...it, group: g.title });
    }
    return out;
  },

  get counts() {
    const all = this.items;
    const done = all.filter(i => this._ticks[i.id]).length;
    return { done, total: all.length };
  },

  get isOpen() { return this._open; },

  async toggle() { this._open ? this.close() : await this.open(); },

  async open() {
    await this.ensure();
    this._open = true;
    this._mount();
    this._render();
  },

  close() {
    this._open = false;
    if (this._root) { this._root.remove(); this._root = null; }
  },

  _mount() {
    if (this._root) return;
    const el = document.createElement('div');
    el.id = 'gg-checklist';
    el.className = 'gg-win gg-win--modal';
    document.body.appendChild(el);
    this._root = el;
  },

  _render() {
    const el = this._root;
    if (!el) return;
    el.textContent = '';

    if (this._err) {
      const e = document.createElement('div');
      e.className = 'gg-win__error';
      e.textContent = `Could not load the checklist: ${this._err}`;
      el.appendChild(e);
      return;
    }

    const { done, total } = this.counts;

    // → de_check-list.md#render
    // THE HEAD NO LONGER STICKS. The frame is a flex column that clips its own
    // overflow, so the head and the foot are siblings of a scrolling middle
    // rather than a sticky element inside one scroller. Same picture, one less
    // stacking rule.
    const head = document.createElement('div');
    head.className = 'gg-win__bar';
    const title = document.createElement('div');
    title.className = 'gg-win__title';
    title.textContent = `RUN CHECKS \u00b7 ${this._data?.version || '?'}`;
    const score = document.createElement('div');
    score.className = 'gg-win__count ' +
      (done === total && total ? 'gg-win__count--ok' : 'gg-win__count--warn');
    score.textContent = `${done}/${total}`;
    const x = document.createElement('button');
    x.textContent = '\u2715';
    x.className = 'gg-win__btn gg-win__btn--x';
    x.addEventListener('click', () => this.close());
    head.append(title, score, x);
    el.appendChild(head);

    const scroll = document.createElement('div');
    scroll.className = 'gg-win__scroll';
    el.appendChild(scroll);

    if (this._data?.note) {
      const n = document.createElement('div');
      n.className = 'gg-win__note';
      n.textContent = this._data.note;
      scroll.appendChild(n);
    }

    for (const g of (this._data?.groups || [])) {
      const gh = document.createElement('div');
      gh.className = 'gg-win__group';
      gh.textContent = (g.title || '').toUpperCase();
      scroll.appendChild(gh);

      for (const it of (g.items || [])) {
        scroll.appendChild(this._row(it));
      }
    }

    const foot = document.createElement('div');
    foot.className = 'gg-win__foot';
    const send = document.createElement('button');
    const plan = this.buildPlan(true);
    send.textContent = `SEND ${plan.auto} TO AI BOT`;
    send.className = 'gg-win__action gg-win__action--go';
    send.addEventListener('click', () => this.sendToAi());
    foot.appendChild(send);

    const reset = document.createElement('button');
    reset.textContent = 'CLEAR ALL TICKS';
    reset.className = 'gg-win__action';
    reset.addEventListener('click', () => { this._ticks = {}; this._save(); this._render(); });
    foot.appendChild(reset);
    el.appendChild(foot);
  },

  _row(it) {
    const ticked = !!this._ticks[it.id];
    const row = document.createElement('div');
    // TICKED IS ONE CLASS ON THE ROW. It used to be five ternaries, one per
    // child, each carrying its own faded copy of the same decision. The
    // cascade already does that job and cannot get one of the five wrong.
    row.className = 'gg-win__item' + (ticked ? ' gg-win__item--done' : '');

    // → de_check-list.md#row
    const box = document.createElement('div');
    box.className = 'gg-win__check';
    box.textContent = ticked ? '\u2713' : '';

    const body = document.createElement('div');
    body.className = 'gg-win__itembody';

    const text = document.createElement('div');
    text.className = 'gg-win__itemtext';
    text.textContent = it.text || it.id;
    body.appendChild(text);

    if (it.expect) {
      const ex = document.createElement('div');
      ex.className = 'gg-win__itemnote';
      ex.textContent = it.expect;
      body.appendChild(ex);
    }
    if (it.how) {
      const how = document.createElement('div');
      how.className = 'gg-win__itemhow';
      how.textContent = it.how;
      body.appendChild(how);
    }
    const badge = document.createElement('span');
    const isAuto = !!(it.auto && it.cmd?.length);
    badge.textContent = isAuto ? 'AUTO' : 'EYE';
    badge.className = 'gg-win__tag' + (isAuto ? '' : ' gg-win__tag--eye');
    body.appendChild(badge);
    if (typeof this._ticks[it.id] === 'object' && this._ticks[it.id]?.by === 'auto') {
      const ab = document.createElement('span');
      ab.textContent = 'TICKED BY BOT';
      ab.className = 'gg-win__tagnote';
      body.appendChild(ab);
    }

    if (it.revert) {
      const rv = document.createElement('div');
      rv.className = 'gg-win__revert';
      rv.textContent = `revert: ${it.revert}`;
      body.appendChild(rv);
    }

    row.append(box, body);
    row.addEventListener('click', () => {
      if (this._ticks[it.id]) delete this._ticks[it.id]; else this._ticks[it.id] = Date.now();
      this._save();
      this._render();
    });
    return row;
  },

  buildPlan(onlyUnticked = true) {
    const out = [];
    let auto = 0, eye = 0;
    for (const g of (this._data?.groups || [])) {
      const rows = (g.items || []).filter(it => !(onlyUnticked && this._ticks[it.id]));
      const runnable = rows.filter(it => it.auto && it.cmd?.length);
      const eyes = rows.filter(it => !(it.auto && it.cmd?.length));
      eye += eyes.length;
      if (!runnable.length && !eyes.length) continue;
      out.push('', `# \u2500\u2500 ${(g.title || '').toUpperCase()} \u2500\u2500`);
      for (const it of runnable) {
        auto++;
        out.push(`# check:${it.id} \u2014 ${it.text}`);
        if (it.expect) out.push(`#   expect: ${it.expect}`);
        for (const c of it.cmd) out.push(c);
        out.push('');
      }
      for (const it of eyes) out.push(`# EYE ONLY \u00b7 ${it.id} \u2014 ${it.text}`);
    }
    const head = [
      `# GG${''}\u2014 RUN CHECKS PLAN \u00b7 ${this._data?.version || '?'}`,
      `# ${auto} command checks \u00b7 ${eye} eye-only (listed, never run \u2014 no command proves a picture)`,
      '# Lines starting with # are comments and are skipped by the runner.',
      '# check:<id> markers tie a result back to its row. Tick the row yourself',
      '# once you have READ the output \u2014 a plan that ran is not a plan that passed.',
    ];
    return { text: head.concat(out).join('\n'), auto, eye };
  },

  markAuto(id, pass, note) {
    if (!pass) { delete this._ticks[id]; }
    else { this._ticks[id] = { at: Date.now(), by: 'auto', note: note || '' }; }
    this._save();
    if (this._open) this._render();
    return !!pass;
  },

  sendToAi() {
    const plan = this.buildPlan(true);
    const c = window._AiConsole;
    if (!c) { this._toast('AI console not loaded', true); return false; }
    try {
      // → de_check-list.md#sendtoai
      if (!c.isOpen) c.open();
      const box = c._input || document.querySelector('#gg-ai-console textarea');
      if (box) {
        box.value = plan.text;
        box.dispatchEvent(new Event('input', { bubbles: true }));
        box.focus();
      } else if (typeof c.paste === 'function') {
        c.paste(plan.text);
      } else {
        navigator.clipboard?.writeText(plan.text);
        this._toast(`Console input not found \u2014 ${plan.auto} checks copied to clipboard`, true);
        return true;
      }
      this._toast(`${plan.auto} checks sent \u00b7 ${plan.eye} eye-only left out`);
      this.close();
      return true;
    } catch (err) {
      console.error('[CheckList] sendToAi failed:', err);
      navigator.clipboard?.writeText(plan.text);
      this._toast('Send failed \u2014 plan copied to clipboard instead', true);
      return false;
    }
  },

  _toast(msg, bad) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.className = 'gg-win__toast' + (bad ? ' gg-win__toast--bad' : '');
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  },

  getDebugInfo() {
    const { done, total } = this.counts;
    return { open: this._open ? 1 : 0, done, total, version: this._data?.version || '?' };
  },
};

if (typeof window !== 'undefined') window._CheckList = CheckList;
export default CheckList;
