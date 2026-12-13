// → mb_hotkeys.md#file
// @role: _fillHotkeys — the hotkeys page. The largest single member and the one most likely to grow
export const HOTKEYS = {
  // → mb_hotkeys.md#hotkeys
  _fillHotkeys(p) {
    const KB = (typeof window !== 'undefined' && window._InKeyboard) || null;
    const BR = (typeof window !== 'undefined' && window._ButtonRegistry) || null;

    if (!KB || typeof KB.list !== 'function') {
      const w = document.createElement('div');
      w.className = 'gg-mb-warn';
      w.textContent = 'InKeyboard is not reachable — no bindings to show.';
      p.appendChild(w);
      return;
    }

    const clashes = new Map();
    try { for (const c of (KB.collisions?.() || [])) clashes.set(c.key, c.button); } catch (_) {}
    const KH = (typeof window !== 'undefined' && window._KeyHealth) || null;
    const C = KH ? KH.COLORS : null;

    // ONE AUTHORITY FOR THE FOUR COLOURS. in_key-health.js owns them; the row
    // publishes them as properties and the sheet reads those. Copying the four
    // into css/ would make a second producer of a palette that has one.
    const wear = (el, c) => {
      if (!c) return el;
      el.style.setProperty('--kh-fill', c.fill);
      el.style.setProperty('--kh-line', c.line);
      el.style.setProperty('--kh-text', c.text);
      return el;
    };

    const HM = (typeof window !== 'undefined' && window._HotkeyMap) || null;
    const rows = KB.list();
    // → mb_hotkeys.md#fillhotkeys
    const MOVE = new Set(['w', 'a', 's', 'd', 'W', 'A', 'S', 'D', 'z']);
    const buckets = [
      ['MOVEMENT \u2014 the pan pad\u2019s keys', rows.filter((r) => MOVE.has(r.key))],
      ['CAMERA', rows.filter((r) => !MOVE.has(r.key) && ['=', '+', '-', '0', 'f'].includes(r.key))],
      ['OTHER', rows.filter((r) => !MOVE.has(r.key) && !['=', '+', '-', '0', 'f'].includes(r.key))],
    ];

    if (C) {
      const leg = document.createElement('div');
      leg.className = 'gg-mb-legend';
      for (const [st, txt] of [['blue', 'bound'], ['grey', 'unbound'], ['red', 'unreachable'], ['yellow', 'called, buggy']]) {
        const chip = document.createElement('span');
        chip.className = 'gg-mb-legend-chip';
        const dot = wear(document.createElement('span'), C[st]);
        dot.className = 'gg-mb-legend-dot';
        chip.appendChild(dot);
        chip.appendChild(document.createTextNode(txt));
        leg.appendChild(chip);
      }
      p.appendChild(leg);
    }

    if (HM) {
      const bar = document.createElement('div');
      bar.className = 'gg-mb-btnrow';
      const mk = (txt, mod, fn) => {
        const b = document.createElement('div');
        b.textContent = txt;
        b.className = 'gg-mb-btn' + (mod ? ' ' + mod : '');
        b.addEventListener('pointerup', (ev) => { ev.stopPropagation(); fn(); });
        return b;
      };
      bar.appendChild(mk('\uff0b BIND A HOTKEY', 'gg-mb-btn--go', () => this._openBind()));
      bar.appendChild(mk('RESET DEFAULTS', 'gg-mb-btn--warn', () => {
        HM.reset(); this._fill(this._model()[this._openTab]);
        this._say('Hotkeys reset to defaults');
      }));
      p.appendChild(bar);
    }

    const line = (key, label, note, st) => {
      const c = C ? C[st] : null;
      const row = wear(document.createElement('div'), c);
      row.className = 'gg-mb-hkrow';
      const k = document.createElement('span');
      k.textContent = key === ' ' ? 'space' : key;
      k.className = 'gg-mb-hkkey';
      row.appendChild(k);
      const t = document.createElement('span');
      t.className = 'gg-mb-hklabel';
      t.textContent = label;
      row.appendChild(t);
      if (KH) row.title = KH.why(key);
      if (note) {
        const n = document.createElement('span');
        n.className = 'gg-mb-hknote';
        n.textContent = note;
        row.appendChild(n);
      }
      return row;
    };

    for (const [title, list] of buckets) {
      if (!list.length) continue;
      const h = document.createElement('div');
      h.textContent = title;
      h.className = 'gg-mb-section';
      p.appendChild(h);
      for (const r of list.sort((a, b) => a.key.localeCompare(b.key))) {
        const st = KH ? KH.state(r.key) : (clashes.has(r.key) ? 'red' : 'blue');
        const note = st === 'red' ? `SHADOWED by ${clashes.get(r.key) || '?'}`
                   : st === 'yellow' ? 'BUG' : r.on;
        p.appendChild(line(r.key, r.label, note, st));
      }
    }

    if (HM) {
      const acts = HM.list();
      const h = document.createElement('div');
      h.textContent = 'ACTIONS \u2014 tap to rebind';
      h.className = 'gg-mb-section gg-mb-section--gap';
      p.appendChild(h);
      if (!acts.length) {
        const e = document.createElement('div');
        e.className = 'gg-mb-empty';
        e.textContent = 'No actions bound.';
        p.appendChild(e);
      }
      for (const a of acts.sort((x, y) => x.key.localeCompare(y.key))) {
        const st = KH ? KH.state(a.key) : 'blue';
        const row = line(a.key, a.entry?.name || a.id, st === 'red' ? 'CLASH' : 'action', st);
        row.classList.add('gg-mb-hkrow--click');
        row.addEventListener('pointerup', (ev) => { ev.stopPropagation(); this._openBind(a.id); });
        p.appendChild(row);
      }
    }

    let btns = [];
    try { btns = (BR?.list?.() || []).filter((b) => b?.hotkey); } catch (_) {}
    if (btns.length) {
      const h = document.createElement('div');
      h.textContent = 'BUTTON HOTKEYS';
      h.className = 'gg-mb-section gg-mb-section--gap';
      p.appendChild(h);
      for (const b of btns.sort((x, y) => x.hotkey.localeCompare(y.hotkey))) {
        p.appendChild(line(b.hotkey, b.id, 'button', KH ? KH.state(b.hotkey) : 'blue'));
      }
    }

    const foot = document.createElement('div');
    foot.className = 'gg-mb-tally';
    const allKeys = [...new Set([...rows.map((r) => r.key), ...btns.map((b) => b.hotkey)])];
    const t = KH ? KH.tally(allKeys) : null;
    foot.textContent = clashes.size
      ? `\u26a0 ${clashes.size} shadowed binding(s) — a button hotkey consumes the key before InKeyboard sees it, so the red rows are UNREACHABLE.`
      : t
        ? `${rows.length} bindings \u00b7 ${btns.length} button hotkeys \u00b7 ${t.blue} blue, ${t.yellow} yellow, ${t.red} red \u00b7 probe coverage ${t.probed}/${t.claimed}. Hold W+A to pan diagonally.`
        : `${rows.length} bindings \u00b7 ${btns.length} button hotkeys \u00b7 no collisions. Hold W+A to pan diagonally.`;
    p.appendChild(foot);
  },
};
