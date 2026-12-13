// → lg_view.md#file
// @role: THE LEGEND VIEW — full-screen wiki over lg_page's derived content. Real DOM text (selectable, copyable), a TOC of jump-links, a sticky current-context heading, and a Fast/Normal/Full toggle

import { VERSION } from '../../../core/co_version.js';
import { VERBS } from '../ai_util.js';
import { AI_EXAMPLES } from '../learn/ma_ai-examples.js';
import { buildLegend, LEVELS } from './lg_page.js';

/* → lg_view.md#why
 * A PAGE, NOT A DIALOG. It mounts full-screen OVER the shell's own body — the
 * transcript and input keep existing underneath, untouched, so closing the
 * Legend returns to exactly where the session was. "Operate the wiki from
 * inside the app, not close the screen" (the request, verbatim) is why this
 * is an overlay and not a route swap: a route swap would tear down the
 * console session to show documentation about the console session.
 *
 * REAL DOM TEXT. Every heading, every body block, every example is a normal
 * element with normal text content — no canvas, nothing that defeats the
 * browser's own text selection. That is what makes it "touchable like a
 * normal textbox" without this file doing anything special to earn it; it is
 * the default behaviour of a <div>, and the only way to lose it is to turn
 * user-select off, which nothing here does.
 *
 * THE LEVEL IS ONE GLOBAL SWITCH, NOT PER-ENTRY. Fast/Normal/Full describes a
 * PERSON'S focus right now, not a property of any one verb — switching mid-
 * read should not require re-choosing a density for every section already
 * scrolled past. Persisted, so the choice survives a close/reopen.
 */

const LS_LEVEL = 'gg-legend-level';   // → lg_view.md#ls-level  persisted user preference, ru_11

const LEVEL_LABEL = { fast: 'FAST', normal: 'NORMAL', hardcore: 'HARDCORE' };

export const LegendView = {
  _root: null, _sticky: null, _list: null, _level: 'normal',

  isOpen() { return !!(this._root && this._root.style.display !== 'none'); },

  /* → lg_view.md#open
   * MOUNTED LAZILY, INTO THE SAME shell._root THE CONSOLE ALREADY OWNS —
   * appended as a sibling layer, not a second top-level window, so it inherits
   * the shell's own position and z-index instead of needing its own drag/frame
   * logic duplicated (ru_08 again, one producer of "where does this window
   * sit"). */
  open(hostEl) {
    if (!this._root) this._build(hostEl);
    this._root.style.display = 'flex';
    this._renderLevel();
  },

  close() { if (this._root) this._root.style.display = 'none'; },
  toggle(hostEl) { this.isOpen() ? this.close() : this.open(hostEl); },

  _build(hostEl) {
    try { const l = localStorage.getItem(LS_LEVEL); if (LEVELS.includes(l)) this._level = l; } catch (_) {}

    const root = document.createElement('div');
    root.className = 'gg-legend';
    root.style.display = 'none';

    // → lg_view.md#header
    // "WHAT CAN I DO FOR YOU : HANDY BOT V?" — V? IS THE LIVE VERSION, NEVER A
    // BAKED STRING. Read from co_version.js, the one producer of the number,
    // so this header cannot ship stamped with last close's version the way
    // tree.txt once did (check-knowledge.md's whole reason for existing).
    const head = document.createElement('div');
    head.className = 'gg-legend__head';
    head.innerHTML =
      `<div class="gg-legend__title">What Can I Do For You&nbsp;:&nbsp;Handy Bot ${VERSION}</div>` +
      `<b class="gg-legend__close" title="Close">\u2715</b>`;
    head.querySelector('.gg-legend__close').addEventListener('click', () => this.close());
    root.appendChild(head);

    // Level toggle — one global switch, not per-entry (lg_view.md#why).
    const levels = document.createElement('div');
    levels.className = 'gg-legend__levels';
    // → lg_view.md#level-title
    // "HARDCORE" IS THE PILL LABEL, "HARDCORE UNIVERSITY" IS THE TITLE. Three
    // pills at "HARDCORE UNIVERSITY" width, un-verified against any real
    // screen, risks the exact class of bug this project keeps naming as EYE:
    // a guess about layout dressed up as a decision. The short label is safe
    // at any width; the full name is one long-press away and appears inside
    // the tier's own content besides.
    const LEVEL_TITLE = { hardcore: 'Hardcore University \u2014 the deep dive, written for a few verbs so far' };
    for (const lv of LEVELS) {
      const b = document.createElement('b');
      b.textContent = LEVEL_LABEL[lv];
      if (LEVEL_TITLE[lv]) b.title = LEVEL_TITLE[lv];
      b.className = 'gg-legend__lvl' + (lv === this._level ? ' gg-legend__lvl--on' : '');
      b.addEventListener('click', () => {
        this._level = lv;
        try { localStorage.setItem(LS_LEVEL, lv); } catch (_) {}
        this._renderLevel();
      });
      levels.appendChild(b);
    }
    root.appendChild(levels);

    const sticky = document.createElement('div');
    sticky.className = 'gg-legend__sticky';
    root.appendChild(sticky);
    this._sticky = sticky;

    const body = document.createElement('div');
    body.className = 'gg-legend__body';
    root.appendChild(body);
    this._body = body;

    hostEl.appendChild(root);
    this._root = root;
    this._levelBtns = levels;
  },

  /* → lg_view.md#render
   * REBUILT ON EVERY LEVEL CHANGE, NOT TOGGLED WITH CSS. Fast/Normal/Hardcore
   * differ in how much TEXT exists, not just how it looks — a CSS show/hide
   * would still ship the Hardcore text into the DOM at Fast density, which is
   * copyable exactly like the visible text is. Someone who selects-all on
   * FAST and pastes it elsewhere should get FAST, not hidden Hardcore prose
   * bleeding through.
   *
   * THE LOAD BOUNDARY. `_deepDives` starts undefined. The wiki/ index is
   * dynamically `import()`ed here, and ONLY here, and ONLY the first time
   * `_level === 'hardcore'` — never eagerly, never on open(), never for
   * Fast or Normal. Cached after the first load so switching back and forth
   * doesn't re-fetch; cleared for nothing, because the content doesn't change
   * within a session. */
  _deepDives: undefined,

  async _renderLevel() {
    if (this._level === 'hardcore' && this._deepDives === undefined) {
      try {
        const { DEEP_DIVES } = await import('./wiki/lw_index.js');
        this._deepDives = DEEP_DIVES;
      } catch (_) { this._deepDives = null; }
      // A person could have switched levels again while the import was in
      // flight. Re-check rather than paint a stale tier over whatever they
      // asked for since.
      if (this._level !== 'hardcore') return;
    }

    const { entries } = buildLegend(VERBS, AI_EXAMPLES, this._deepDives || undefined);
    this._body.innerHTML = '';
    this._toc(entries);

    for (const e of entries) {
      const sec = document.createElement('div');
      sec.className = 'gg-legend__sec';
      sec.id = `gg-legend-${e.id}`;

      const h = document.createElement('div');
      h.className = 'gg-legend__h';
      h.textContent = `${e.key ? e.key + '  ' : ''}${e.heading}` +
        (this._level === 'hardcore' && !e.hasDeepDive ? '  \u00b7 not written yet' : '');
      sec.appendChild(h);

      const p = document.createElement('div');
      p.className = 'gg-legend__p';
      p.textContent = e[this._level];
      sec.appendChild(p);

      this._body.appendChild(sec);
    }

    for (const b of this._levelBtns.children) {
      b.classList.toggle('gg-legend__lvl--on', b.textContent === LEVEL_LABEL[this._level]);
    }

    this._wireScroll(entries);
  },

  /* → lg_view.md#toc
   * THE LEGEND OF THE LEGEND — a table of contents whose rows are real
   * touchable jump-links, each scrolling the body to its own heading. "Legend"
   * in the PDF sense: a key printed once at the top that tells you what
   * follows and lets you jump straight to it. */
  _toc(entries) {
    const toc = document.createElement('div');
    toc.className = 'gg-legend__toc';
    const label = document.createElement('div');
    label.className = 'gg-legend__toclabel';
    label.textContent = `LEGEND \u2014 ${entries.length} commands`;
    toc.appendChild(label);

    const list = document.createElement('div');
    list.className = 'gg-legend__toclist';
    for (const e of entries) {
      const a = document.createElement('b');
      a.className = 'gg-legend__tocitem';
      a.textContent = e.heading;
      a.addEventListener('click', () => {
        document.getElementById(`gg-legend-${e.id}`)?.scrollIntoView({ block: 'start' });
      });
      list.appendChild(a);
    }
    toc.appendChild(list);
    this._body.appendChild(toc);
  },

  /* → lg_view.md#sticky
   * THE CURRENT-CONTEXT HEADING. Whichever section heading last crossed the
   * top of the viewport is mirrored into the sticky bar — a person mid-scroll
   * always knows which command they are reading about, the same job a PDF
   * reader's running header does. IntersectionObserver rather than a scroll
   * listener: it does not fire every pixel, so it costs nothing on a frame
   * this window shares with nothing else running (ru_01 — the console is not
   * meant to tax the engine it measures). */
  _wireScroll(entries) {
    if (this._io) this._io.disconnect();
    if (typeof IntersectionObserver === 'undefined') return;

    this._io = new IntersectionObserver((rows) => {
      const visible = rows.filter((r) => r.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) this._sticky.textContent = visible.target.dataset.heading;
    }, { root: this._body, threshold: 0, rootMargin: '0px 0px -85% 0px' });

    for (const e of entries) {
      const el = document.getElementById(`gg-legend-${e.id}`);
      if (el) { el.dataset.heading = e.heading; this._io.observe(el); }
    }
    this._sticky.textContent = entries[0]?.heading || '';
  },
};

export default LegendView;
