// → sh_tray.md#file
// @role: THE SHARE TRAY — one producer for the armed payload, and a slot per KIND so a byte map and a history export can be armed at once instead of overwriting each other in silence. Part of share

// → sh_tray.md#why
// SIX WRITERS, ONE SLOT, NO COMPLAINT. `_armed` was assigned directly by
// cmd_share, _armAfterPlan, _shareTap, ai_profile, ai_history and by_map. Every
// one of them clobbered whatever was already there and none of them said so.
//
// THE WORST PATH WAS AUTOMATIC. `_tplRun` ends with `share brief`, which calls
// _armAfterPlan, which overwrites the slot. So the sequence a person would
// actually type — arm the byte map, run the queue, tap the button — sent the
// brief and dropped the map, and the button looked identical either way.
//
// ru_08, ONE PRODUCER PER VALUE. `_arm(kind, part)` is now the only writer. The
// tray is keyed by KIND, so a second arming of the same kind replaces (correct:
// there is one current history export) while a different kind coexists
// (correct: a map and a history export are both owed).

const LABEL = {
  run:     'this run \u2014 transcript or brief',
  history: 'history bank \u2014 every recorded run',
  prefs:   'preferences \u2014 the knobs you keep',
  bytemap: 'BYTE MAP \u2014 the legend for K1/D1 indices',
};

const _kb = (t) => `${((t || '').length / 1024).toFixed(1)}kB`;

export const TRAY = {

  _tray: {},          // → sh_tray.md#tray

  // → sh_tray.md#arm
  // THE ONLY WRITER. Everything that used to assign `_armed` calls this.
  _arm(kind, part) {
    if (!part || !part.text) return null;
    part.kind = kind;

    const had = Object.keys(this._tray).filter(k => k !== kind);
    this._tray[kind] = part;
    this._armed = part;
    this._paintShare?.();

    // NAMED, NOT SILENT. The old behaviour destroyed the other payload here.
    // The new behaviour keeps it, and the only way anyone learns that is if it
    // is said.
    if (had.length) {
      this._say(`\u2192 CLAUDE tray \u00b7 ${Object.keys(this._tray).length} armed: ` +
                `${Object.keys(this._tray).join(', ')} \u00b7 tap the button to pick`, 'good');
    }
    return part;
  },

  _trayList() {
    return Object.entries(this._tray).map(([kind, part]) => ({ kind, part }));
  },

  // → sh_tray.md#drop
  // Called on a completed send and on a cancel. Dropping the sent kind and
  // re-arming the next one is what makes "arm three, send three" one tap each
  // instead of three re-typed commands.
  _trayDrop(kind) {
    if (kind) delete this._tray[kind];
    else this._tray = {};
    const next = this._trayList()[0];
    this._armed = next ? next.part : null;
    this._paintShare?.();
  },

  // → sh_tray.md#pick
  // ONE ITEM IS NOT A CHOICE. The picker only appears at two or more, because a
  // confirmation sheet in front of the single obvious payload is the kind of
  // friction that makes a person stop exporting.
  _trayPick(then) {
    const list = this._trayList();
    if (list.length <= 1) return then(list[0]?.part || null);

    const wrap = document.createElement('div');
    wrap.className = 'gg-win__scrim gg-win__scrim--dock';
    const card = document.createElement('div');
    card.className = 'gg-win gg-win--dock';

    const head = document.createElement('div');
    head.className = 'gg-win__bar gg-win__bar--still';
    head.textContent = `\u2192 CLAUDE \u00b7 ${list.length} ARMED`;
    card.appendChild(head);

    const body = document.createElement('div');
    body.className = 'gg-win__scroll gg-win__scroll--pad';

    for (const { kind, part } of list) {
      const row = document.createElement('div');
      row.className = 'gg-win__pick';
      const mark = document.createElement('b');
      mark.className = 'gg-win__mark';
      mark.textContent = '\u25cb';
      const txt = document.createElement('div');
      txt.className = 'gg-win__picktext';
      txt.innerHTML =
        `<div>${LABEL[kind] || kind}</div>` +
        `<div class="gg-win__picksub">${part.name} \u00b7 ${_kb(part.text)}</div>` +
        `<div class="gg-win__pickblurb">${part.why || ''}</div>`;
      row.appendChild(mark); row.appendChild(txt);
      row.addEventListener('click', () => {
        wrap.remove();
        this._armed = part;
        this._paintShare?.();
        then(part);
      });
      body.appendChild(row);
    }
    card.appendChild(body);

    const foot = document.createElement('div');
    foot.className = 'gg-win__foot';
    const tally = document.createElement('div');
    tally.className = 'gg-win__tally';
    const total = list.reduce((a, x) => a + x.part.text.length, 0);
    tally.textContent = `${(total / 1024).toFixed(1)}kB armed in total`;
    const close = document.createElement('b');
    close.textContent = 'CLOSE';
    close.className = 'gg-win__btn gg-win__btn--ghost';
    close.addEventListener('click', () => { wrap.remove(); then(null); });
    foot.appendChild(tally); foot.appendChild(close);
    card.appendChild(foot);

    wrap.appendChild(card);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) { wrap.remove(); then(null); } });
    document.body.appendChild(wrap);
  },
};

export default TRAY;
