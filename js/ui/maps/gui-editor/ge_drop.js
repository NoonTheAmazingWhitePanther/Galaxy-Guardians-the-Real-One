// → ge_drop.md#file
// @role: the droplist tab — what an empty cell can become. A part of GuiEditor, assembled by the barrel
import { InDroplist } from '../../../input/in_droplist.js';
import { KEY_ROWS, VirtualKeyboard } from '../../../input/in_virtual-keyboard.js';
import { KnobList } from '../ma_knob-list.js';
import { _cellKey } from './ge_util.js';
// → ge_drop.md#drop
import { KEY_ORDER } from '../../../input/in_virtual-keyboard.js';

const LS_OPEN = 'gg-drop-open-v1';

export const drop = {
  _dropTab: 'triggers',

  // → ge_drop.md#open-sections
  // WHICH SECTIONS ARE OPEN, REMEMBERED. A picker that reopens everything on
  // every launch makes the collapse pointless: the work of closing what you do
  // not use has to survive, or nobody does it twice.
  //
  // CLOSED IS THE DEFAULT AND THE SET STORES WHAT IS OPEN, not what is closed.
  // The other way round, a section added later would arrive open — and new
  // sections are exactly the ones a returning user has not decided about.
  _openSecs: null,

  _loadOpen() {
    if (this._openSecs) return this._openSecs;
    let arr = [];
    try { arr = JSON.parse(localStorage.getItem(LS_OPEN) || '[]') || []; } catch (_) { arr = []; }
    // First run has no record at all, which is different from a record that
    // says nothing is open. An empty picker would read as an empty registry.
    if (!Array.isArray(arr) || !arr.length) arr = ['DEBUG', 'SYSTEM'];
    this._openSecs = new Set(arr);
    return this._openSecs;
  },

  _saveOpen() {
    try { localStorage.setItem(LS_OPEN, JSON.stringify([...this._loadOpen()])); } catch (_) {}
  },

  _secOpen(name) { return this._loadOpen().has(name); },

  _toggleSec(name) {
    const o = this._loadOpen();
    if (o.has(name)) o.delete(name); else o.add(name);
    this._saveOpen();
  },

  // → ge_drop.md#sectionrow
  // THE HEADING IS THE BUTTON. A separate chevron would be a second target the
  // width of a thumbnail on a phone; the whole row toggles, and the count is
  // there so a closed section still says how much it is hiding.
  _sectionHead(name, count, open, onTap) {
    const h = document.createElement('div');
    h.style.cssText = 'display:flex;gap:8px;align-items:center;padding:7px 6px;margin-top:4px;' +
      'border-radius:7px;cursor:pointer;background:rgba(127,216,255,0.07);' +
      'border:1px solid rgba(127,216,255,0.16);';
    h.innerHTML =
      `<span style="width:12px;color:#7fd8ff;font-size:11px">${open ? '\u25be' : '\u25b8'}</span>` +
      `<span style="flex:1;font-weight:700;font-size:11px;letter-spacing:0.4px;color:#7fd8ff">${name}</span>` +
      `<span style="color:rgba(255,255,255,0.42);font-size:11px;font-variant-numeric:tabular-nums">${count}</span>`;
    h.addEventListener('pointerup', (ev) => { ev.stopPropagation(); onTap(); });
    return h;
  },

  // → ge_drop.md#allrow
  // ONE TAP FOR ALL OF THEM. It opens everything unless everything is already
  // open, in which case it closes everything — so the button is never a no-op
  // and never needs a second state to read.
  _allRow(names, refill) {
    const anyClosed = names.some(n => !this._secOpen(n));
    const b = document.createElement('div');
    b.style.cssText = 'padding:6px 8px;margin:0 2px 6px;border-radius:7px;cursor:pointer;' +
      'text-align:center;font:700 10px system-ui;letter-spacing:0.4px;' +
      'color:rgba(255,255,255,0.62);border:1px solid rgba(127,216,255,0.18);';
    b.textContent = anyClosed ? '\u25be  OPEN ALL' : '\u25b8  COLLAPSE ALL';
    b.addEventListener('pointerup', (ev) => {
      ev.stopPropagation();
      const o = this._loadOpen();
      if (anyClosed) for (const n of names) o.add(n);
      else o.clear();
      this._saveOpen();
      refill();
    });
    return b;
  },

  _openDrop(c, r) {
    this._closeDrop();
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:95;background:rgba(10,14,22,0.96);border:1px solid rgba(127,216,255,0.4);border-radius:12px;padding:10px;max-height:60vh;overflow:auto;min-width:250px;color:#dfe9f5;font:13px system-ui;';
    d.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    document.body.appendChild(d);
    this._drop = d;

    const place = (id) => {
      const key = _cellKey(c, r);
      this._pageLayout()[key] = { id, w: 1 };
      this._save(); this._closeDrop();
      this._fadeIn = key;    // → ge_drop.md#place
      this._render();
    };

    const fill = () => {
      d.innerHTML = '';
      const h = document.createElement('div');
      h.textContent = 'InsertAButton';
      h.style.cssText = 'font-weight:700;color:#7fd8ff;margin:2px 4px 8px;letter-spacing:0.5px;';
      d.appendChild(h);
      // → ge_drop.md#fill
      const tabs = document.createElement('div');
      tabs.style.cssText = 'display:flex;gap:6px;margin:0 2px 8px;';
      for (const [tid, label] of [['triggers', 'TRIGGERS'], ['knobs', 'KNOBS'], ['readings', 'READINGS'], ['keys', 'KEYS']]) {
        const t = document.createElement('div');
        const on = this._dropTab === tid;
        t.textContent = label;
        t.style.cssText = 'flex:1;text-align:center;padding:6px 0;border-radius:8px;font-weight:700;font-size:11px;letter-spacing:0.3px;cursor:pointer;' +
          (on ? 'background:rgba(127,216,255,0.18);color:#7fd8ff;border:1px solid rgba(127,216,255,0.5);'
              : 'color:rgba(255,255,255,0.6);border:1px solid rgba(127,216,255,0.15);');
        t.addEventListener('pointerup', (ev) => { ev.stopPropagation(); this._dropTab = tid; fill(); });
        tabs.appendChild(t);
      }
      d.appendChild(tabs);

      if (this._dropTab === 'keys') {
        const note = document.createElement('div');
        note.style.cssText = 'font-size:10px;color:rgba(180,200,225,0.7);margin:0 4px 6px;line-height:1.4;';
        note.textContent = 'Tap a key to place it here. Keys send real keydown/keyup — hotkeys and holds behave exactly as a physical keyboard.';
        d.appendChild(note);

        const mkPlace = (text, mode, col, title) => {
          const b = document.createElement('div');
          b.style.cssText = 'flex:1;text-align:center;padding:9px 0;border-radius:8px;' +
            `background:rgba(${col},0.12);border:1px solid rgba(${col},0.5);color:rgb(${col});` +
            'font:700 11px system-ui;cursor:pointer;';
          b.textContent = text;
          b.title = title;
          b.addEventListener('pointerup', (ev) => { ev.stopPropagation(); this._placeKeyboard(c, r, mode); this._closeDrop(); });
          return b;
        };
        const placeRow = document.createElement('div');
        placeRow.style.cssText = 'display:flex;gap:6px;margin:0 2px 8px;';
        placeRow.appendChild(mkPlace('\u2328 FIT TO GRID', 'fit', '127,255,170',
          `Wraps every key at ${this._cols} columns — all ${KEY_ORDER.length} land. Use this one.`));
        placeRow.appendChild(mkPlace('QWERTY SHAPE', 'qwerty', '127,216,255',
          'True keyboard shape. Rows are 14 wide — on this ' + this._cols + '-column grid the right side will not fit.'));
        d.appendChild(placeRow);

        for (const row of KEY_ROWS) {
          const rowEl = document.createElement('div');
          rowEl.style.cssText = 'display:flex;gap:3px;margin:0 2px 3px;';
          for (const kid of row) {
            const k = document.createElement('div');
            k.textContent = VirtualKeyboard.label(kid);
            k.style.cssText = 'flex:1;min-width:0;text-align:center;padding:7px 0;border-radius:5px;' +
              'background:rgba(20,26,38,0.9);border:1px solid rgba(180,200,225,0.3);' +
              'font:600 12px system-ui;color:rgba(240,246,255,0.9);cursor:pointer;overflow:hidden;';
            k.title = InDroplist.get(`key:${kid}`)?.desc || kid;
            k.addEventListener('pointerup', (ev) => { ev.stopPropagation(); place(`key:${kid}`); });
            rowEl.appendChild(k);
          }
          d.appendChild(rowEl);
        }
      } else if (this._dropTab === 'triggers') {
        // → ge_drop.md#triggers
        // A CLOSED SECTION BUILDS NOTHING. This tab used to make a row, a
        // connected() probe and an innerHTML parse for every entry in the
        // registry, on every open and on every tab switch — around a hundred
        // and thirty of each, to show a list nobody reads all of. Now the
        // headings are always built and the rows only for what is open, so the
        // cost of opening the picker is the number of sections.
        // MODE FACES STAY IN THE LIST. Filtering `e.family` out looked tidy —
        // they are derived entries, not hand-registered ones — and would have
        // removed selection.box, aims.joystick and every other face from the
        // picker. Default layouts place those, so the picker would have been
        // unable to restore by hand what the app places by default.
        const groups = InDroplist.bySection(e => !e.isKey);
        const names = [...groups.keys()];
        d.appendChild(this._allRow(names, fill));
        for (const [name, list] of groups) {
          const open = this._secOpen(name);
          d.appendChild(this._sectionHead(name, list.length, open,
            () => { this._toggleSec(name); fill(); }));
          if (!open) continue;
          for (const e of list) {
            const row = document.createElement('div');
            row.style.cssText = 'display:flex;gap:10px;align-items:center;padding:8px 6px 8px 18px;border-radius:8px;cursor:pointer;';
            const ok = InDroplist.connected(e.id);
            const mark = ok === true ? '\u2713' : ok === false ? '\u2717' : '?';
            const mcol = ok === true ? '#7fffaa' : ok === false ? '#ff6b6b' : '#ffd77f';
            row.innerHTML = `<span style="font-size:16px">${e.glyph}</span>` +
              `<span style="font-weight:600;flex:1">${e.name}</span>` +
              `<span style="color:${mcol};font-weight:700;font-size:15px;font-family:monospace">${mark}</span>`;
            const why = InDroplist.note(e.id);
            row.title = (ok === false && why ? `\u2717 ${why}\n` : ok === null ? '? no probe declared \u2014 connection unverified\n' : '') + (e.desc || '');
            if (ok === false) row.style.opacity = '0.55';
            row.addEventListener('pointerup', (ev) => { ev.stopPropagation(); place(e.id); });
            d.appendChild(row);
          }
        }
      } else if (this._dropTab === 'readings') {
        const up = document.createElement('div');
        up.style.cssText = 'display:flex;gap:10px;align-items:center;padding:8px 6px;border-radius:8px;cursor:pointer;';
        up.innerHTML = `<span style="font-size:16px">\ud83d\udce1</span><span style="font-weight:600">UPDATE STACK</span><span style="color:rgba(255,255,255,0.4);font-size:11px">\u00a724 colors</span>`;
        up.title = 'The update stack as a widget \u2014 recent lines, colored by level (blue system \u00b7 green user \u00b7 red error \u00b7 yellow warn). Size it freely.';
        up.addEventListener('pointerup', (ev) => { ev.stopPropagation(); place('updates'); });
        d.appendChild(up);
        if (!KnobList.loaded) {
          const w8 = document.createElement('div');
          w8.textContent = 'harvesting the readings\u2026';
          w8.style.cssText = 'padding:10px 6px;color:rgba(255,255,255,0.55);font-style:italic;';
          d.appendChild(w8);
          KnobList.load().then(() => { if (this._drop === d && this._dropTab === 'readings') fill(); });
          return;
        }
        // → ge_drop.md#readings
        // GROUPED BY THE PANEL THAT OWNS THE READING. The panel name was
        // already on every row as trailing grey text, repeated once per line;
        // as a heading it is written once and the row gets its width back.
        // KnobList.readStat is a live read per row, so a closed section is not
        // just fewer nodes, it is fewer reads.
        const byPanel = new Map();
        for (const st of KnobList.stats()) {
          const k = st.panel || 'OTHER';
          if (!byPanel.has(k)) byPanel.set(k, []);
          byPanel.get(k).push(st);
        }
        d.appendChild(this._allRow([...byPanel.keys()], fill));
        for (const [name, list] of byPanel) {
          const open = this._secOpen(name);
          d.appendChild(this._sectionHead(name, list.length, open,
            () => { this._toggleSec(name); fill(); }));
          if (!open) continue;
          for (const st of list) {
            const row = document.createElement('div');
            row.style.cssText = 'display:flex;gap:8px;align-items:baseline;padding:7px 6px 7px 18px;border-radius:8px;cursor:pointer;';
            row.innerHTML =
              `<span style="font-weight:600;flex:1">${st.name}</span>` +
              `<span style="color:#7fffaa;font-variant-numeric:tabular-nums">${KnobList.readStat(st.path)}</span>`;
            row.title = `${st.path} \u2014 read-only`;
            row.addEventListener('pointerup', (ev) => { ev.stopPropagation(); place(`stat:${st.path}`); });
            d.appendChild(row);
          }
        }
      } else {
        if (!KnobList.loaded) {
          const w8 = document.createElement('div');
          w8.textContent = 'harvesting the manuals\u2026';
          w8.style.cssText = 'padding:10px 6px;color:rgba(255,255,255,0.55);font-style:italic;';
          d.appendChild(w8);
          KnobList.load().then(() => { if (this._drop === d && this._dropTab === 'knobs') fill(); });
          return;
        }
        // → ge_drop.md#knobs
        // THE LONGEST LIST IN THE PICKER, and the one that most needed this.
        const byPanel = new Map();
        for (const k of KnobList.list()) {
          const p2 = k.panel || 'OTHER';
          if (!byPanel.has(p2)) byPanel.set(p2, []);
          byPanel.get(p2).push(k);
        }
        d.appendChild(this._allRow([...byPanel.keys()], fill));
        for (const [name, list] of byPanel) {
          const open = this._secOpen(name);
          d.appendChild(this._sectionHead(name, list.length, open,
            () => { this._toggleSec(name); fill(); }));
          if (!open) continue;
          for (const k of list) {
            const row = document.createElement('div');
            row.style.cssText = 'display:flex;gap:8px;align-items:baseline;padding:7px 6px 7px 18px;border-radius:8px;cursor:pointer;';
            row.innerHTML =
              `<span style="font-weight:600;flex:1">${k.name}</span>` +
              `<span style="color:#ffd77f;font-variant-numeric:tabular-nums">${KnobList.valueLabel(k.key)}</span>`;
            row.title = `ManualOverrides.${k.key} \u2014 ${k.spec.mode === 'mult' ? '\u00d72/\u00f72' : `\u00b1${k.spec.step ?? 1}`}${k.spec.steps ? ' ladder' : ''}`;
            row.addEventListener('pointerup', (ev) => { ev.stopPropagation(); place(`knob:${k.key}`); });
            d.appendChild(row);
          }
        }
      }
    };
    fill();
  },

  _closeDrop() { if (this._drop) { this._drop.remove(); this._drop = null; } },
};
