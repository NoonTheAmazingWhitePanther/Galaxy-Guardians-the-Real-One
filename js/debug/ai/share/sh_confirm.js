// → sh_confirm.md#file
// @role: the share confirm panel
import { _shareBlocker, _okPlan, _kb } from '../ai_share.js';

export const CONFIRM = {
  // → sh_confirm.md#confirm
  _shareConfirm(p) {
    const wrap = document.createElement('div');
    wrap.className = 'gg-win__scrim';
    const card = document.createElement('div');
    card.className = 'gg-win gg-win--card';
    const blocker = _shareBlocker();
    card.innerHTML =
      '<div class="gg-win__bar">' +
      '\ud83e\udd16 SHARE WITH CLAUDE</div>' +
      '<div class="gg-win__body">' +
      `<div class="gg-win__lead">${p.name}</div>` +
      `<div class="gg-win__dim">${_kb(p.text)} \u00b7 ${p.why}</div>` +
      // → sh_confirm.md#shareconfirm
      (blocker
        ? `<div class="gg-win__warn">\u26a0 ${blocker}</div>` +
          `<div class="gg-win__dim">OK will ${_okPlan()}.</div>`
        : '<div class="gg-win__dim">Android picks the app. ' +
          'We cannot restrict the list \u2014 no browser allows it. After the ' +
          'first send Claude sits in the first slot.</div>') +
      '</div>';
    const row = document.createElement('div');
    row.className = 'gg-win__actions gg-win__actions--end';
    const mk = (label, primary) => {
      const b = document.createElement('b');
      b.textContent = label;
      b.className = 'gg-win__btn ' +
        (primary ? 'gg-win__btn--primary' : 'gg-win__btn--ghost');
      return b;
    };
    const cancel = mk('CANCEL', false), ok = mk('OK', true);
    row.appendChild(cancel); row.appendChild(ok);
    card.appendChild(row); wrap.appendChild(card);
    document.body.appendChild(wrap);
    return { wrap, ok, cancel };
  },
};

export default CONFIRM;
