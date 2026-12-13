// → cy_import.md#file
// @role: THE LANDING — where a carried vault comes back down on the other browser. A MIGRATION and not a backup: every key crosses, because the moment someone maintains a list of the important ones, the list is what breaks
import { carryJoin } from './cy_chunk.js';
import { classifyStore, classifyKey, splitPrefs } from './cy_class.js';

export const CARRY_IMPORT = {
  // → cy_import.md#carry-import
  _carryLanding() {
    const wrap = document.createElement('div');
    wrap.className = 'gg-win gg-win--sheet gg-win--over';

    const head = document.createElement('div');
    head.className = 'gg-win__head';
    head.innerHTML = 'CARRY \u00b7 LANDING<br><span class="gg-win__sub">' +
      'Paste every part into the box. Order does not matter. Anything between the parts is ignored.</span>';

    const ta = document.createElement('textarea');
    ta.placeholder = 'paste ##GG-CARRY 1/5 ...## here, then 2/5, then 3/5 ...';
    ta.className = 'gg-win__field';

    const note = document.createElement('div');
    note.className = 'gg-win__msg gg-win__msg--tall';
    note.textContent = 'Nothing checked yet.';

    const row = document.createElement('div');
    row.className = 'gg-win__actions gg-win__actions--wrap';
    const check = document.createElement('b');
    check.textContent = 'CHECK';
    check.className = 'gg-win__btn gg-win__btn--big gg-win__btn--grow gg-win__btn--primary';
    const restore = document.createElement('b');
    restore.textContent = 'SAME DEVICE';
    const other = document.createElement('b');
    other.textContent = 'OTHER DEVICE';
    const close = document.createElement('b');
    close.textContent = 'CLOSE';
    close.className = 'gg-win__btn gg-win__btn--big gg-win__btn--danger';

    // ARMING IS ONE CALL IN BOTH DIRECTIONS. It used to be four rebuilds of a
    // local button string, and the disarm copies had already drifted from the
    // arm copies by a border.
    const arm = (on) => {
      restore.className = 'gg-win__btn gg-win__btn--big ' +
        (on ? 'gg-win__btn--armed' : 'gg-win__btn--idle');
      other.className = 'gg-win__btn gg-win__btn--big ' +
        (on ? 'gg-win__btn--primary' : 'gg-win__btn--idle');
    };
    arm(false);

    // THE NOTE CARRIES A FACE, NEVER A COLOUR — and never a face BUILT from a
    // fragment either. A class assembled by interpolation cannot be checked
    // against the sheet, which is the one thing the gate exists to do.
    const NOTE = 'gg-win__msg gg-win__msg--tall';
    const BAD = `${NOTE} gg-win__msg--bad`;
    const OK = `${NOTE} gg-win__msg--ok`;
    const tell = (text, cls) => { note.className = cls || NOTE; note.textContent = text; };

    let ready = null;    // → cy_import.md#ready

    check.addEventListener('click', () => {
      const j = carryJoin(ta.value);
      ready = null;
      arm(false);

      if (!j.n) { note.className = BAD; note.textContent =
        'No carry parts found. A part starts with ##GG-CARRY and ends with ##GG-END \u2014 ' +
        'paste the whole thing including those lines.'; return; }

      if (j.corrupt.length) { note.className = BAD; note.textContent =
        `\u26a0 part(s) ${j.corrupt.join(', ')} do not match their own hash \u2014 they were ` +
        `TRUNCATED in transit. Re-copy exactly those parts and paste again.`; return; }

      if (j.missing.length) { note.className = BAD; note.textContent =
        `Have ${j.have.join(', ')} of ${j.n}. MISSING ${j.missing.join(', ')}. ` +
        `A half vault written over a whole one is worse than no migration \u2014 refusing.`; return; }

      if (!j.intact) { note.className = BAD; note.textContent =
        'All parts present but the joined payload does not match its total hash. ' +
        'Something was edited between copy and paste. Refusing.'; return; }

      let obj = null;
      try { obj = JSON.parse(j.text); } catch (e) {
        tell('Joined cleanly but the payload is not a vault: ' + (e?.message || e), BAD);
        return;
      }
      if (!obj || obj.kind !== 'gg-vault' || !obj.store) {
        tell('Joined cleanly but this is not a `carry vault` payload. ' +
          'A transcript cannot be restored \u2014 only read.', BAD);
        return;
      }

      const keys = Object.keys(obj.store);
      let over = 0;
      for (const k of keys) { try { if (localStorage.getItem(k) !== null) over++; } catch (_) {} }
      const c = classifyStore(obj.store);
      ready = obj;
      note.className = OK;
      note.innerHTML =
        `\u2713 INTACT \u00b7 ${j.n}/${j.n} parts \u00b7 vault from ${obj.version || '?'} ` +
        `taken ${obj.at || '?'} \u00b7 ${keys.length} keys<br>` +
        `<b>CARRY ${c.CARRY.length}</b> yours \u00b7 <b>MERGE ${c.MERGE.length}</b> the record ` +
        `\u00b7 <b>LOCAL ${c.LOCAL.length}</b> this-machine-only<br>` +
        `<span class="gg-win__sub">SAME DEVICE restores everything. ` +
        `OTHER DEVICE drops the ${c.LOCAL.length} LOCAL key(s), never overwrites the ` +
        `${c.MERGE.length} MERGE key(s), and strips device-tuned performance knobs \u2014 ` +
        `a POCO\u2019s renderScale on a desktop wastes the desktop, silently.</span>`;
      arm(true);
    });

    // → cy_import.md#carrylanding
    const doRestore = (sameDevice) => {
      if (!ready) { tell('Tap CHECK first. RESTORE is only armed by an intact payload.', BAD); return; }
      let wrote = 0, failed = 0, skipped = 0, kept = 0, stripped = [];
      for (let [k, v] of Object.entries(ready.store)) {
        const cls = classifyKey(k).cls;
        if (!sameDevice) {
          if (cls === 'LOCAL') { skipped++; continue; }
          // → cy_import.md#dorestore
          if (cls === 'MERGE') {
            let has = null; try { has = localStorage.getItem(k); } catch (_) {}
            if (has !== null) { kept++; continue; }
          }
          if (k === 'gg-user-prefs') { const sp = splitPrefs(v); v = sp.portable; stripped = sp.stripped; }
        }
        try { localStorage.setItem(k, v); wrote++; } catch (_) { failed++; }
      }
      note.className = failed ? BAD : OK;
      note.innerHTML =
        `<b>${wrote} written</b>${failed ? `, <b>${failed} FAILED</b> (storage full or blocked)` : ''}` +
        (skipped ? ` \u00b7 ${skipped} LOCAL skipped` : '') +
        (kept ? ` \u00b7 ${kept} MERGE key(s) LEFT ALONE \u2014 this device already had a record` : '') +
        (stripped.length ? `<br>stripped device knobs: ${stripped.join(', ')}` : '') +
        `<br><b>RELOAD THE PAGE NOW</b> \u2014 modules read their storage at boot and will not ` +
        `see any of this until they do.`;
      ready = null;
      arm(false);
    };
    restore.addEventListener('click', () => doRestore(true));
    other.addEventListener('click', () => doRestore(false));

    close.addEventListener('click', () => wrap.remove());

    row.appendChild(check); row.appendChild(restore); row.appendChild(other); row.appendChild(close);
    wrap.appendChild(head); wrap.appendChild(ta); wrap.appendChild(note); wrap.appendChild(row);
    document.body.appendChild(wrap);
    ta.focus();
  },
};

export default CARRY_IMPORT;
