// → ai_shell.md#file
// @role: the window itself — state, build, submit, dispatch. A part of AiConsole, assembled by the barrel
import { ManualOverrides } from '../../core/co_governor.js';
import { BenchSchedule } from '../de_bench-schedule.js';
import { CHIPS } from '../maps/ma_ai-recipes.js';
import { CAP_MAX, CAP_MIN, CAP_STEP, Pages } from '../measure/mx_pages.js';
import { LS_GAP, LS_HIST, MAX_HIST, VERBS } from './ai_util.js';
import { LegendView } from './legend/lg_view.js';

export const shell = {
  isOpen: false,

  _root: null, _log: null, _input: null, _lastReport: '',

  _hist: [], _histIx: -1,

  _busy: false,
  // → ai_shell.md#shell

  _running: false, _stopped: false, _gap: 600,

  _header: null,

  _queueLabel: null,

  toggle() { this.isOpen ? this.close() : this.open(); },

  open() {
    this._build();
    this.isOpen = true;
    this._root.style.display = 'flex';
    this._frameApply?.();
    // → ai_shell.md#open
  },

  close() {
    this.isOpen = false;
    if (this._root) this._root.style.display = 'none';
    try { this._input.blur(); } catch (_) {}
  },

  _build() {
    if (this._root || typeof document === 'undefined') return;
    try { this._hist = JSON.parse(localStorage.getItem(LS_HIST) || '[]'); } catch (_) { this._hist = []; }
    try { const g = parseInt(localStorage.getItem(LS_GAP), 10); if (Number.isFinite(g)) this._gap = g; } catch (_) {}

    const root = document.createElement('div');
    root.id = 'gg-ai-console';
    // → ai_shell.md#build
    // THE LOOK LEFT THIS FILE. Every colour, edge and radius is now
    // css/base/01b_window.css under .gg-win. What stays inline is STATE:
    // where the window sits, how big it is, and whether it is showing.
    root.className = 'gg-win';
    root.style.cssText = 'position:fixed;left:0;top:0;z-index:120;display:none;';

    const bar = document.createElement('div');
    bar.className = 'gg-win__bar';
    bar.innerHTML =
      '<span data-drag="1" class="gg-win__title">\ud83e\udd16 HANDY BOT' +
      '<span class="gg-win__hint"> \u2014 hold to drag</span></span>';
    const mkBtn = (label, title, fn) => {
      const b = document.createElement('b');
      b.textContent = label; b.title = title;
      // → ai_shell.md#mkbtn
      b.className = 'gg-win__btn';
      b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
      return b;
    };
    /* → ai_shell.md#barbtns
     * THE SHARE/MORE/HISTORY/TODO CLUSTER GETS ITS OWN SCROLLING SUB-ROW.
     * SIZING IS REAL — FRAME/CENTRE let the window shrink narrower than four
     * buttons plus a title, and .gg-win__bar's own overflow was `hidden`: at a
     * narrow enough frame, buttons past the edge were not clipped-but-
     * reachable, they were GONE, with no scroll and no other way to reach
     * them.
     *
     * NOT FIXED BY SCROLLING THE WHOLE BAR. The title span is the drag
     * handle — ai_frame.js's `down()` starts a window-move from a pointerdown
     * anywhere on the bar that isn't a button. Making the ENTIRE bar a native
     * scroll container would put that same touch gesture — a horizontal drag
     * starting on empty bar space — into competition between the browser's
     * own scroll and this file's custom pointer-based drag-to-move, and which
     * one wins on real touch hardware is not a question a desk can answer.
     * Scoping the scroll to just the button cluster sidesteps the conflict
     * entirely: the title's drag zone and the buttons' scroll zone are two
     * different elements, never fighting over one gesture.
     *
     * CLOSE IS PINNED OUTSIDE THE SCROLLER, ALWAYS LAST, NEVER SCROLLABLE.
     * The one button that must always be reachable, however narrow the frame
     * gets, is the one that gets you out. */
    const barBtns = document.createElement('div');
    barBtns.className = 'gg-win__barbtns';
    bar.appendChild(barBtns);

    this._shareBtn = mkBtn('\u2192 CLAUDE', 'Share this run with Claude', () => this._shareTap());
    barBtns.appendChild(this._shareBtn);
    this._paintShare?.();
    this._moreBtn = mkBtn('MORE', 'Pick test templates by section', () => this._moreTap());
    barBtns.appendChild(this._moreBtn);
    this._paintMore?.();
    this._histBtn = mkBtn('HISTORY', 'Every recorded run', () => this._historyTap());
    barBtns.appendChild(this._histBtn);
    this._paintHistory?.();
    // → ai_shell.md#todobtn
    // THE TODO DOOR. It prints into the transcript and mounts nothing, so
    // pressing it cannot dismiss the window it was pressed in.
    this._todoBtn = mkBtn('TODO', 'Todos banked by former sessions', () => this._todoTap());
    barBtns.appendChild(this._todoBtn);
    this._paintTodo?.();

    bar.appendChild(mkBtn('\u2715', 'Close', () => this.close()));
    root.appendChild(bar);

    const tools = document.createElement('div');
    tools.className = 'gg-win__tools';
    tools.appendChild(mkBtn('CLS', 'Clear the transcript', () => { this._log.textContent = ''; }));
    tools.appendChild(mkBtn('COPY', 'Copy the last report block', () => this._copy()));
    tools.appendChild(mkBtn('EXPORT', 'Save the whole transcript as a .txt file', () => this.cmd_export()));
    tools.appendChild(mkBtn('FRAME', 'Where this window sits and how big it is', () => this.cmd_frame([])));
    tools.appendChild(mkBtn('CENTRE', 'Put it back in the middle at the default size', () => this.cmd_frame(['reset'])));
    tools.appendChild(mkBtn('PROFILE', 'You, your hours, and every preference this app keeps', () => this._profileTap()));
    tools.appendChild(mkBtn('CAPS', 'What this shell can actually do', () => this.cmd_caps()));
    tools.appendChild(mkBtn('?', 'Every command, explained', () => this.cmd_help([])));
    // → ai_shell.md#legend
    // LEGEND OPENS INTO THIS SAME root, NOT A NEW WINDOW. LegendView mounts
    // itself as a layer over the transcript already inside `root` — closing it
    // returns to exactly where the session was, per lg_view.md#why.
    tools.appendChild(mkBtn('LEGEND', 'Full-screen guide to everything Handy Bot does', () => LegendView.toggle(root)));
    // → ai_shell.md#split
    // STARTS OFF. cmd_split() lazily mounts and toggles on first press — the
    // "start it as a full one" requirement holds by construction, since
    // SplitView.mount() only runs the first time this button is pressed.
    tools.appendChild(mkBtn('SPLIT', 'Split into two panes \u2014 left keeps running, right fills with live byte progress', () => this.cmd_split()));
    root.appendChild(tools);

    const log = document.createElement('div');
    log.className = 'gg-win__log';
    root.appendChild(log);
    this._log = log;

    const chips = document.createElement('div');
    chips.className = 'gg-win__chips';
    for (const r of CHIPS) {
      const c = document.createElement('b');
      c.textContent = `${r.glyph} ${r.title}`;
      c.title = r.blurb;
      c.className = 'gg-win__chip';
      c.addEventListener('click', (e) => {
        e.stopPropagation();
        this._input.value = 'run ' + r.id;
        this._submit();
      });
      chips.appendChild(c);
    }
    root.appendChild(chips);

    const piano = document.createElement('div');
    piano.className = 'gg-win__keys';
    for (const v of VERBS) {
      const k = document.createElement('b');
      k.textContent = v.key;
      k.title = v.use + ' — ' + v.desc;
      k.className = 'gg-win__key';
      k.addEventListener('pointerdown', (e) => {
        e.stopPropagation(); e.preventDefault();
        k.classList.add('gg-win__key--down');
      });
      k.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        k.classList.remove('gg-win__key--down');
        const needsArg = /</.test(v.use);
        this._input.value = v.name + (needsArg ? ' ' : '');
        try { this._input.focus(); } catch (_) {}
        if (!needsArg) this._submit();
      });
      piano.appendChild(k);
    }

    const manTick = document.createElement('b');
    const paintMan = () => {
      const open = (() => { try { return ManualOverrides.manIsOpen(); } catch (_) { return false; } })();
      manTick.textContent = open ? 'MAN\u2713' : 'MAN';
      manTick.title = open
        ? 'MAN OPEN — automation MAY write manual overrides. Tap to lock. `man log` shows what it wrote.'
        : 'MAN LOCKED — automation cannot write manual overrides. Your own hand still works. Tap to open.';
      manTick.className = 'gg-win__key gg-win__key--wide '
        + (open ? 'gg-win__key--open' : 'gg-win__key--shut');
    };
    manTick.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      try { ManualOverrides.manSet(!ManualOverrides.manIsOpen(), 'tick'); } catch (_) {}
      paintMan();
      this._input.value = 'man';
      this._submit();
    });
    paintMan();
    piano.insertBefore(manTick, piano.firstChild);
    this._paintMan = paintMan;

    root.appendChild(piano);

    const gapWrap = document.createElement('div');
    gapWrap.className = 'gg-win__row';
    const gapLabel = document.createElement('span');
    const slider = document.createElement('input');
    slider.type = 'range'; slider.min = '0'; slider.max = '5000'; slider.step = '100';
    slider.value = String(this._gap);
    slider.className = 'gg-win__slider';
    const paintGap = () => { gapLabel.textContent = `GAP ${this._gap}ms`; };
    slider.addEventListener('input', (e) => {
      e.stopPropagation();
      this._gap = parseInt(slider.value, 10) || 0;
      paintGap();
      try { localStorage.setItem(LS_GAP, String(this._gap)); } catch (_) {}
    });
    slider.addEventListener('pointerdown', (e) => e.stopPropagation());
    paintGap();
    gapWrap.appendChild(gapLabel);
    gapWrap.appendChild(slider);
    this._queueLabel = document.createElement('span');
    this._queueLabel.className = 'gg-win__count';
    gapWrap.appendChild(this._queueLabel);
    root.appendChild(gapWrap);
    this._paintGap = paintGap;

    // → ai_shell.md#capwrap
    // THE PAGE CAP, ON A SLIDER, IN THE ROOM WHERE THE PASTE HAPPENS. 8000 was
    // a guess about what a clipboard survives and this project has never tested
    // it. The slider is not a preference — it is the instrument for that test:
    // move it, close a run, paste a page, and see whether it arrived whole.
    // Pages.setCap is the only writer; this row reads back what the clamp
    // actually stored rather than what the thumb asked for.
    const capWrap = document.createElement('div');
    capWrap.className = 'gg-win__row';
    const capLabel = document.createElement('span');
    const capSlider = document.createElement('input');
    capSlider.type = 'range';
    capSlider.min = String(CAP_MIN);
    capSlider.max = String(CAP_MAX);
    capSlider.step = String(CAP_STEP);
    capSlider.value = String(Pages.cap);
    capSlider.className = 'gg-win__slider';
    capSlider.title = 'Characters per page. Applies to the NEXT run written; pages already in the cache keep the cap they were cut at.';
    const capNote = document.createElement('span');
    capNote.className = 'gg-win__count';
    // → ai_shell.md#paintcap
    const paintCap = () => {
      const cap = Pages.cap;
      capSlider.value = String(cap);
      capLabel.textContent = `PAGE ${cap}`;
      let st = null;
      try { st = Pages.stats; } catch (_) {}
      // The cut-at set is shown whenever the cache holds pages cut at a cap
      // other than the live one, because that is exactly when a short paste
      // has an explanation the live number cannot give.
      const other = (st?.cutAt || []).filter(c => c !== cap);
      capNote.textContent = other.length ? `\u26a0 cache also holds ${other.join('/')}` : (st?.runs ? `${st.runs} runs` : '');
    };
    capSlider.addEventListener('input', (e) => {
      e.stopPropagation();
      Pages.setCap(capSlider.value);
      paintCap();
    });
    capSlider.addEventListener('pointerdown', (e) => e.stopPropagation());
    paintCap();
    capWrap.appendChild(capLabel);
    capWrap.appendChild(capSlider);
    capWrap.appendChild(capNote);
    root.appendChild(capWrap);
    this._paintCap = paintCap;

    const promptWrap = document.createElement('div');
    promptWrap.className = 'gg-win__prompt';
    promptWrap.innerHTML = '<span class="gg-win__caret">\u203a</span>';
    const input = document.createElement('textarea');
    input.rows = 1; input.spellcheck = false; input.autocomplete = 'off';
    input.setAttribute('autocapitalize', 'off'); input.setAttribute('autocorrect', 'off');
    input.placeholder = 'one command, or paste a whole list \u2014 Enter runs, Shift+Enter new line';
    input.className = 'gg-win__input';
    const grow = () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, Math.round(innerHeight * 0.28)) + 'px';
    };
    input.addEventListener('input', grow);
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this._submit(); }
      else if (e.key === 'ArrowUp' && !input.value.includes('\n'))   { e.preventDefault(); this._recall(1); }
      else if (e.key === 'ArrowDown' && !input.value.includes('\n')) { e.preventDefault(); this._recall(-1); }
    });
    input.addEventListener('paste', () => setTimeout(grow, 0));
    promptWrap.appendChild(input);
    const runBtn = mkBtn('RUN', 'Run this prompt or list', () => this._submit());
    runBtn.style.marginBottom = '2px';
    promptWrap.appendChild(runBtn);
    root.appendChild(promptWrap);
    this._input = input;
    this._grow = grow;

    const grip = document.createElement('div');
    grip.title = 'Drag to resize';
    grip.className = 'gg-win__grip';
    root.appendChild(grip);

    root.addEventListener('pointerdown', (e) => e.stopPropagation());

    document.body.appendChild(root);
    this._root = root;
    this._frameInit?.(bar, grip);
    if (typeof window !== 'undefined') window._AiConsole = this;

    this._say('HANDY BOT \u2014 developer prompts. Tap a CHIP for a named recipe, a KEY for a raw verb, or type help.');
    this._say('Paste a WHOLE LIST and press RUN \u2014 it runs them in order, waiting for each. GAP sets the pause.');
    this._say('EXPORT saves the whole run as a .txt (use it instead of COPY when the run is long).');
    try {
      const late = BenchSchedule.overdue();
      this._say(BenchSchedule.dueLine(), late.length ? 'bad' : 'good');
      if (late.length) this._say('Tap a chip, or type: run ' + late[0], 'bad');
    } catch (e) {}
  },

  _submit() {
    const raw = (this._input.value || '');
    if (!raw.trim() || this._busy || this._running) return;
    const lines = raw.split('\n')
      .map(s => s.trim())
      .filter(s => s && !s.startsWith('#'));
    if (!lines.length) return;

    this._input.value = '';
    try { this._grow(); } catch (_) {}

    // → ai_shell.md#submit
    if (lines.length === 1) {
      this._hist.unshift(lines[0]);
      if (this._hist.length > MAX_HIST) this._hist.length = MAX_HIST;
      this._histIx = -1;
      try { localStorage.setItem(LS_HIST, JSON.stringify(this._hist)); } catch (_) {}
    }

    this._runList(lines);
  },

  run(line) {
    const parts = String(line).trim().split(/\s+/);
    const verb = (parts.shift() || '').toLowerCase();
    const v = verb === '?' ? 'help' : verb;
    const fn = this['cmd_' + v];
    if (typeof fn !== 'function') {
      this._say(`unknown: ${verb}. Type help, or tap a key.`, 'bad');
      return;
    }
    return fn.call(this, parts, line);    // → ai_shell.md#run
  },

};
