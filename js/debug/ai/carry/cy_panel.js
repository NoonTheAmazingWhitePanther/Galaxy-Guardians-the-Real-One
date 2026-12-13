// → cy_panel.md#file
// @role: THE CARRY PANEL — COPY 1/5, tap, COPY 2/5, until the payload is out. THE BUTTON ADVANCES ONLY IF THE COPY ACTUALLY SUCCEEDED; advancing on tap would let a blocked clipboard finish looking complete
import { carryChunks } from './cy_chunk.js';

export const CARRY_PANEL = {
  // → cy_panel.md#carry-panel
  _carryPanel(payload, max) {
    const parts = carryChunks(payload.text, max);
    let ix = 0;                        // → cy_panel.md#ix
    const done = new Set();

    const wrap = document.createElement('div');
    wrap.className = 'gg-win gg-win--sheet gg-win--over';

    const head = document.createElement('div');
    head.className = 'gg-win__head';

    const dots = document.createElement('div');
    dots.className = 'gg-win__dots';

    const ta = document.createElement('textarea');
    ta.readOnly = false;               // → cy_panel.md#carrypanel
    ta.className = 'gg-win__field';

    const note = document.createElement('div');
    note.className = 'gg-win__msg';

    const row = document.createElement('div');
    row.className = 'gg-win__actions';
    const copy = document.createElement('b');
    copy.className = 'gg-win__btn gg-win__btn--big gg-win__btn--grow gg-win__btn--primary';
    const sel = document.createElement('b');
    sel.textContent = 'SELECT';
    sel.className = 'gg-win__btn gg-win__btn--big';
    const close = document.createElement('b');
    close.textContent = 'CLOSE';
    close.className = 'gg-win__btn gg-win__btn--big gg-win__btn--danger';

    const paint = () => {
      const n = parts.length;
      const p = parts[ix];
      head.innerHTML =
        `${payload.name}<br>` +
        `<span class="gg-win__sub">` +
        `${payload.text.length.toLocaleString()} chars \u00b7 ${n} part${n > 1 ? 's' : ''} \u00b7 ` +
        `max ${max.toLocaleString()}/part \u00b7 id ${parts[0].id}</span>`;

      dots.innerHTML = '';
      parts.forEach((q, k) => {
        const d = document.createElement('span');
        const state = done.has(k) ? 'done' : (k === ix ? 'now' : 'todo');
        d.textContent = `${q.i}`;
        d.className = 'gg-win__dot' +
          (state === 'done' ? ' gg-win__dot--done' : state === 'now' ? ' gg-win__dot--now' : '');
        dots.appendChild(d);
      });

      if (done.size === n) {
        copy.textContent = `\u2713 ALL ${n} PARTS COPIED \u2014 tap to start over`;
        copy.classList.add('gg-win__btn--armed');
        ta.value = '';
        note.textContent =
          `Every part has left the device. Paste them in order \u2014 or in any order; ` +
          `each part carries its own index and hash, so a reader can name a missing one.`;
      } else {
        copy.textContent = `COPY ${p.i}/${n}`;
        copy.classList.remove('gg-win__btn--armed');
        ta.value = p.wrapped;
        note.textContent =
          `Part ${p.i} of ${n}, ${p.chars.toLocaleString()} chars. Tap COPY, paste it, ` +
          `then come back and tap COPY ${p.i + 1 > n ? n : p.i + 1}/${n}. ` +
          `The counter only advances if the copy actually worked.`;
      }
    };

    copy.addEventListener('click', async () => {
      if (done.size === parts.length) { done.clear(); ix = 0; return paint(); }
      const p = parts[ix];
      let ok = false;
      try {
        if (navigator?.clipboard?.writeText) { await navigator.clipboard.writeText(p.wrapped); ok = true; }
      } catch (_) { ok = false; }

      if (!ok) {
        ta.focus(); ta.select();
        note.textContent =
          `\u26a0 CLIPBOARD BLOCKED \u2014 part ${p.i} did NOT copy and the counter has not ` +
          `moved. The text is selected above; copy it by hand, then tap COPY ${p.i}/${parts.length} ` +
          `again to move on.`;
        note.classList.add('gg-win__msg--bad');
        return;
      }

      note.classList.remove('gg-win__msg--bad');
      done.add(ix);
      if (ix < parts.length - 1) ix++;
      paint();
    });

    sel.addEventListener('click', () => { ta.focus(); ta.select(); });
    close.addEventListener('click', () => {
      if (done.size && done.size < parts.length) {
        const left = parts.length - done.size;
        note.textContent = `\u26a0 ${left} part(s) NOT copied. Tap CLOSE again to abandon them.`;
        note.classList.add('gg-win__msg--bad');
        close.textContent = 'CLOSE ANYWAY';
        close.onclick = () => wrap.remove();
        return;
      }
      wrap.remove();
    });

    row.appendChild(copy); row.appendChild(sel); row.appendChild(close);
    wrap.appendChild(head); wrap.appendChild(dots); wrap.appendChild(ta);
    wrap.appendChild(note); wrap.appendChild(row);
    document.body.appendChild(wrap);
    paint();
    return parts.length;
  },
};

export default CARRY_PANEL;
