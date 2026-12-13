// → mb_fill.md#file
// @role: _fill — the page body for an ordinary tab
export const FILL = {
  // → mb_fill.md#fill
  _fill(tab) {
    const p = this._panel;
    p.innerHTML = '';
    p.scrollTop = 0;

    if (tab.custom === 'hotkeys') { this._fillHotkeys(p); return; }

    let live = 0, held = 0;

    for (const g of tab.groups) {
      if (g.label) {
        const h = document.createElement('div');
        h.textContent = g.label;
        h.className = 'gg-mb-group';
        p.appendChild(h);
      }
      for (const it of g.items) {
        if (it.label === '\u2014') {
          const d = document.createElement('div');
          d.className = 'gg-mb-sep';
          p.appendChild(d);
          continue;
        }
        const isLive = typeof it.fn === 'function';
        isLive ? live++ : held++;

        const row = document.createElement('div');
        row.className = isLive ? 'gg-mb-item' : 'gg-mb-item gg-mb-item--held';

        const name = document.createElement('span');
        name.textContent = it.label;
        row.appendChild(name);

        if (!isLive) {
          const mark = document.createElement('span');
          mark.textContent = '\u22ef';                   // → mb_fill.md#fill
          mark.className = 'gg-mb-mark';
          row.appendChild(mark);
          row.title = 'Reserved — no handler yet. See docs/todo/js/ui/to_ui.md';
        }

        row.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); });
        row.addEventListener('pointerup', (e) => {
          e.stopPropagation();
          if (isLive) {
            this.close();
            try { it.fn(); }
            catch (err) { console.error(`[Menubar] '${it.label}' threw:`, err?.stack || err); }
          } else {
            this._say(`${tab.name} \u25b8 ${it.label} \u2014 reserved, not built yet`);
          }
        });
        p.appendChild(row);
      }
    }

    const foot = document.createElement('div');
    foot.className = 'gg-mb-foot';
    foot.textContent = `${live} live \u00b7 ${held} held \u22ef`;
    this._panel.appendChild(foot);
  },
};
