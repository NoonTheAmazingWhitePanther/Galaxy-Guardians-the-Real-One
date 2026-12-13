// → sh_where.md#file
// @role: where-the-file-went and the capability probe for the share channel
import { originOf } from '../ai_util.js';
export const WHERE = {
  // → sh_where.md#where
  _whereIsIt(name) {
    const ua = navigator.userAgent || '';
    const android = /Android/i.test(ua);
    const L = [
      `\u2713 ${name}`,
      '',
      'WHERE IT WENT \u2014 a page cannot read this, so here is where to look:',
    ];
    if (android) {
      L.push('  Internal storage \u203a Download\u2044');
      L.push('     full path usually  /storage/emulated/0/Download/' + name);
      L.push('  Any file manager opens it: Files by Google, Material Files, or');
      L.push('  Spck\u2019s own file tree if you point it at that folder.');
      L.push('  Some in-app WebViews put it under the HOST APP\u2019s folder instead \u2014');
      L.push('  if Download is empty, search the filename rather than browsing.');
    } else {
      L.push('  Your browser\u2019s download folder \u2014 usually ~/Downloads/' + name);
    }
    L.push('');
    L.push('AND IT IS NOT THE ONLY COPY. This run is already in the history');
    L.push('bank: `history` lists it, `history export` re-arms the whole bank.');
    L.push('A lost file is an inconvenience, not a lost measurement.');
    this._report('SAVED', L.join('\n'));
  },

  cmd_caps() {
    const has = (b) => (b ? '\u2713 yes' : '\u2717 no ');
    const rows = [
      ['secure context', typeof window !== 'undefined' && window.isSecureContext],
      ['navigator.share', typeof navigator?.share === 'function'],
      ['share files', typeof navigator?.canShare === 'function'],
      ['clipboard write', typeof navigator?.clipboard?.writeText === 'function'],
      ['file picker', typeof window?.showSaveFilePicker === 'function'],
      ['localStorage', (() => { try { localStorage.setItem('_t', '1'); localStorage.removeItem('_t'); return true; } catch (_) { return false; } })()],
    ];
    this._report('CAPABILITIES', [
      ...rows.map(([k, v]) => `  ${has(v)}   ${k}`),
      '',
      `origin   ${originOf()}`,
      `agent    ${(navigator.userAgent || '').slice(0, 90)}`,
      '',
      'A preview WebView can be missing every one of the first five. This is',
      'read ONCE, here, rather than discovered at the moment of use \u2014 which is',
      'the worst possible moment to learn a delivery path does not exist.',
    ].join('\n'));
  },
};

export default WHERE;
