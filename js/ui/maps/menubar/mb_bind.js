// → mb_bind.md#file
// @role: _openBind — the rebinding dialog, plus _say, the one place this file talks back
export const BIND = {
  // → mb_bind.md#bind
  _openBind(presetId = null) {
    const HM = window._HotkeyMap, KB = window._InKeyboard, DL = window._InDroplist;
    if (!HM) return;
    const p = this._panel;
    p.innerHTML = '';
    p.scrollTop = 0;

    const head = (txt) => {
      const h = document.createElement('div');
      h.textContent = txt;
      h.className = 'gg-mb-head';
      p.appendChild(h);
    };
    const back = () => { this._fill(this._model()[this._openTab]); };

    // → mb_bind.md#openbind
    const pickKey = (id, entry) => {
      p.innerHTML = '';
      head(`BIND \u2192 ${entry?.name || id}`);
      const note = document.createElement('div');
      note.className = 'gg-mb-note';
      note.textContent = 'Pick a key. Red keys are already owned by a movement or camera binding and cannot be taken.';
      p.appendChild(note);

      const taken = new Set();
      try { for (const b of (KB?.list?.() || [])) taken.add(b.key); } catch (_) {}

      const ROWS = [
        '1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', '`-=[];\',./',
      ];
      for (const rowStr of ROWS) {
        const rowEl = document.createElement('div');
        rowEl.className = 'gg-mb-keyrow';
        for (const ch of rowStr) {
          const owned = taken.has(ch);
          const cur = HM.idFor(ch);
          const k = document.createElement('div');
          k.textContent = ch;
          k.className = 'gg-mb-key' + (owned ? ' gg-mb-key--taken' : cur ? ' gg-mb-key--bound' : '');
          if (owned) {
            let lbl = ch;
            try { lbl = (KB.list().find((b) => b.key === ch) || {}).label || ch; } catch (_) {}
            k.title = `Taken by "${lbl}" — pick another.`;
          } else {
            k.title = cur ? `Currently: ${cur} — binding here replaces it.` : `Bind to '${ch}'`;
            k.addEventListener('pointerup', (ev) => {
              ev.stopPropagation();
              const res = HM.bind(ch, id);
              let msg = `'${ch}' \u2192 ${entry?.name || id}`;
              if (res.replaced) msg += ` (replaced ${res.replaced})`;
              if (res.movedFrom) msg += ` (moved from '${res.movedFrom}')`;
              this._say(msg);
              back();
            });
          }
          rowEl.appendChild(k);
        }
        p.appendChild(rowEl);
      }

      const cur = HM.keyFor(id);
      const foot = document.createElement('div');
      foot.className = 'gg-mb-btnrow';
      // THE TINT IS A CLASS, NOT A TRIPLE. Passing '255,107,107' through JS
      // would move the literal rather than remove it.
      const mk = (txt, mod, fn) => {
        const b = document.createElement('div');
        b.textContent = txt;
        b.className = 'gg-mb-btn' + (mod ? ' ' + mod : '');
        b.addEventListener('pointerup', (ev) => { ev.stopPropagation(); fn(); });
        return b;
      };
      if (cur) foot.appendChild(mk(`UNBIND '${cur}'`, 'gg-mb-btn--danger', () => {
        HM.unbind(cur); this._say(`Unbound '${cur}'`); back();
      }));
      foot.appendChild(mk('\u2190 BACK', '', back));
      p.appendChild(foot);
    };

    if (presetId) { pickKey(presetId, DL?.get?.(presetId)); return; }

    head('PICK AN ACTION TO BIND');
    let list = [];
    try { list = (DL?.list?.() || []).filter((e) => !e.isKey); } catch (_) {}
    for (const e of list) {
      const ok = (() => { try { return e.probe ? !!e.probe() : null; } catch (_) { return false; } })();
      const row = document.createElement('div');
      row.className = 'gg-mb-act' + (ok === false ? ' gg-mb-act--dead' : '');
      row.innerHTML = `<span class="gg-mb-act-glyph">${e.glyph || '\u25cf'}</span>` +
        `<span class="gg-mb-act-name">${e.name || e.id}</span>` +
        `<span class="gg-mb-act-tag${ok === false ? ' gg-mb-act-tag--bad' : ''}">` +
        `${ok === false ? '\u2717 not connected' : (HM.keyFor(e.id) ? `'${HM.keyFor(e.id)}'` : '')}</span>`;
      row.addEventListener('pointerup', (ev) => { ev.stopPropagation(); pickKey(e.id, e); });
      p.appendChild(row);
    }
    const foot = document.createElement('div');
    foot.className = 'gg-mb-footrow';
    const b = document.createElement('div');
    b.textContent = '\u2190 BACK';
    b.className = 'gg-mb-btn';
    b.addEventListener('pointerup', (ev) => { ev.stopPropagation(); back(); });
    foot.appendChild(b);
    p.appendChild(foot);
  },

  _say(msg) {
    try { window.UpdateFeed?.push(msg); return; } catch (_) {}
    console.log(`[Menubar] ${msg}`);
  },
};
