// → sh_paste.md#file
// @role: the on-screen select-all fallback for the share channel
export const PASTE = {
  // → sh_paste.md#paste
  _sharePaste(p) {
    const wrap = document.createElement('div');
    wrap.className = 'gg-win gg-win--sheet';
    const head = document.createElement('div');
    head.className = 'gg-win__head';
    head.textContent = `${p.name} — select all, then share by hand`;
    const ta = document.createElement('textarea');
    ta.value = p.text;
    ta.className = 'gg-win__field';
    const row = document.createElement('div');
    row.className = 'gg-win__actions gg-win__actions--end';
    const sel = document.createElement('b'), close = document.createElement('b');
    sel.textContent = 'SELECT ALL';
    sel.className = 'gg-win__btn gg-win__btn--primary';
    close.textContent = 'CLOSE';
    close.className = 'gg-win__btn gg-win__btn--ghost';
    sel.addEventListener('click', () => { ta.focus(); ta.select(); });
    close.addEventListener('click', () => wrap.remove());
    row.appendChild(sel); row.appendChild(close);
    wrap.appendChild(head); wrap.appendChild(ta); wrap.appendChild(row);
    document.body.appendChild(wrap);
    this._say('every automated path was blocked \u2014 the text is on screen instead', 'bad');
  },

  async _shareTap() {
    // → sh_paste.md#pick
    // MORE THAN ONE ARMED PAYLOAD MEANS A CHOICE, AND THE CHOICE BELONGS HERE
    // AT THE BUTTON, NOT AT THE COMMAND. Arming used to be the choice, which
    // meant the choice was made minutes earlier and then silently revised by
    // whatever ran last.
    if (Object.keys(this._tray || {}).length > 1) {
      return this._trayPick((picked) => { if (picked) this._shareTap(); });
    }
    if (!this._armed) {
      const p = this._sharePayload('');
      if (p?.empty) return this._say(
        'NOTHING HAS RUN YET \u2014 only the boot banner is in the transcript. ' +
        'Run a template or a recipe; this button lights when one finishes.', 'bad');
      if (!p) return this._say('nothing to share yet', 'bad');
      this._arm('run', p);
    }
    const p = this._armed;
    const { wrap, ok, cancel } = this._shareConfirm(p);
    const done = (go) => {
      wrap.remove();
      if (go) this._shareFire();
      else { this._trayDrop(p.kind); this._say('share cancelled', 'bad'); }
    };
    ok.addEventListener('click', () => done(true));
    cancel.addEventListener('click', () => done(false));
    wrap.addEventListener('click', (e) => { if (e.target === wrap) done(false); });
  },
};

export default PASTE;
