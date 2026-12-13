// → mn_veil.md#file
// @role: THE ARRIVAL CORNER — the one writer of the loading veil's percentage, and the ledger of what each boot step actually cost

// → mn_veil.md#why
// THE READOUT HAD NO PRODUCER. The veil's right corner has read 0% in every
// artifact that shipped it. It was wired to Paster.pct, and the Paster is
// enqueued from exactly one place — dr_modes.js, group 'reveal' — behind
// debugOn. Nothing in the boot path ever armed it, so `total` was 0, `pct`
// was 0, and _paintVeil was never called at all. A number that cannot move is
// worse than no number: it reports progress that is not being measured.
//
// ONE PRODUCER, NOT TWO. co_version.js writes the LEFT corner because it is
// the only module that knows the build. This writes the RIGHT corner because
// it is the only module that knows how far init has walked. The Paster keeps
// its own job — staging births for the reveal — and is not touched here.

// → mn_veil.md#steps-are-not-time
// STEPS ARE NOT MILLISECONDS, AND THIS IS NOT A TIME BAR. The percentage is
// steps-completed over steps-declared. The steps are NOT equal cost — nobody
// has measured them — so 50% means half the work items, not half the wait.
//
// That is why `ledger` exists. Every step records its real duration on the way
// past, at no cost worth naming, so the question "should these be weighted"
// becomes answerable instead of arguable. Read it with `BootVeil.report()`
// after boot. UNTIL SOMEBODY READS IT, THE BAR IS HONEST AND COARSE, and the
// coarseness is stated rather than hidden behind a smooth animation.

const PCT_ID = 'gg-veil-pct';

export const BootVeil = {
  _total: 0,
  _done: 0,
  _at: 0,
  _last: 0,

  // the per-step cost record — { name, ms, atPct }
  ledger: [],

  get pct() {
    return this._total ? Math.round((this._done / this._total) * 100) : 0;
  },

  // → mn_veil.md#declare
  // DECLARED UP FRONT, NEVER GROWN. A denominator that rises while the
  // numerator climbs is how a bar goes backwards; init knows its own length
  // before it starts, so it says so once.
  declare(total) {
    this._total = Math.max(0, total | 0);
    this._done = 0;
    this.ledger.length = 0;
    this._at = this._now();
    this._last = this._at;
    this._paint();
  },

  step(name) {
    if (this._done >= this._total) return;
    this._done++;
    const t = this._now();
    this.ledger.push({
      name: String(name || '?'),
      ms: +(t - this._last).toFixed(1),
      atPct: this.pct,
    });
    this._last = t;
    this._paint();
  },

  // → mn_veil.md#done
  // 100 IS ASSERTED, NOT ACCUMULATED. If a step threw and was skipped, the
  // count is short and the corner would rest on 80-something while the game
  // ran behind it. The veil is already gone by then; the corner should agree.
  done() {
    this._done = this._total;
    this._paint();
  },

  get totalMs() {
    return +(this._last - this._at).toFixed(1);
  },

  // → mn_veil.md#report
  // THE ONLY THING THAT CAN SETTLE THE WEIGHTING QUESTION. Printed on demand,
  // never at boot — a console.log in the boot path is a cost paid by everyone
  // to answer a question one person asked once.
  report() {
    const rows = this.ledger.map(
      (r) => `${String(r.atPct).padStart(3)}%  ${r.ms.toFixed(1).padStart(7)}ms  ${r.name}`,
    );
    return [
      `BOOT — ${this._done}/${this._total} steps · ${this.totalMs}ms total`,
      ...rows,
      'steps are not milliseconds; this table is why that can be checked',
    ].join('\n');
  },

  _now() {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
  },

  // → mn_veil.md#paint
  // GUARDED AND SILENT, like the build corner. No veil, a test harness or Node
  // and nothing here throws and nothing here logs. The static "0%" in
  // index.html is the honest floor if this never runs.
  _paint() {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(PCT_ID);
    if (el) el.textContent = `${this.pct}%`;
  },
};

if (typeof window !== 'undefined') window._BootVeil = BootVeil;

export default BootVeil;
