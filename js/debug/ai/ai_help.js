// → ai_help.md#file
// @role: the verb catalogue, printed. A part of AiConsole, assembled by the barrel
import { VERB, VERBS, _pad } from './ai_util.js';
import { LegendView } from './legend/lg_view.js';

export const help = {
  /* → ai_help.md#legend
   * TEXT INVOCATION FOR THE SAME PAGE THE LEGEND BUTTON OPENS. `cmd_help`
   * stays the terse console-line form; this opens the full-screen wiki. Both
   * read VERBS directly and neither duplicates the other's content —
   * lg_page.md#why is the reason there is only one description of what a verb
   * does, rendered two ways. */
  cmd_legend() {
    if (typeof document === 'undefined') return this._say('legend needs a live window \u2014 open the shell first', 'bad');
    LegendView.toggle(this._root);
  },

  cmd_help(a) {
    if (a[0]) {
      const v = VERB[a[0].toLowerCase()];
      if (!v) return this._say(`no such command: ${a[0]}`, 'bad');
      return this._say(`${v.use}\n    ${v.desc}`);
    }
    const w = Math.max(...VERBS.map(x => x.use.length));
    this._say('COMMANDS \u2014 every one of them:\n' +
      VERBS.map(x => '  ' + _pad(x.use, w) + '  ' + x.desc).join('\n') +
      '\n\nHistory: \u2191/\u2193. Keys above type their verb. COPY takes the last report.');
  },

  // → ai_help.md#help
};
