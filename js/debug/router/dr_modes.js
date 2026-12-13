// → dr_modes.md#file
// @role: the master switch and the console/stats/edit modes, plus page changes. A part of DebugRouter, assembled by the barrel
import { Paster } from '../../boot/bo_paster.js';
import { PanelTrail } from '../de_panel-trail.js';
import { WorkWheel } from '../de_work-wheel.js';
import { PanelPages } from '../maps/ma_panel-pages.js';
import { KnobMaster } from '../de_knob-master.js';
import { knobsCancel } from '../../input/debug/down/dn_knobs.js';
import { InDebug } from '../../input/in_debug.js';
import { FACE_PANELS, FACE_KNOBS, PAGES, faceOfPage, pageNumber, faceFromFlags, isFace } from './dr_faces.js';

export const modes = {
  setMaster(on) {
    on = !!on;
    if (on === this.masterEnabled) return this.masterEnabled;
    return this.toggleAll();
  },

  toggleAll() {
    this.masterEnabled = !this.masterEnabled;
    // → dr_modes.md#toggleall
    if (!this.masterEnabled && this._guiEditMode) this.setGuiEditMode(false);
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('dbg-on', this.masterEnabled);
      document.body.classList.toggle('dbg-console', this.masterEnabled && this._consoleMode);
    }
    for (const panel of this.panels) panel._chromeDirty = true;
    try { window._InAims?.syncDebugPanels(); } catch (_) {}
    try { window._ConsoleView?.sync(); } catch (_) {}
    return this.masterEnabled;
  },

  // → dr_modes.md#modes

  // → dr_modes.md#setface
  // THE FOUR FACES, SET IN ONE CALL, ON THE OBJECT THAT OWNS THEM. The order
  // matters and is the whole reason this is not left to callers: clear the
  // faces that are LEAVING before setting the one ARRIVING, or two are briefly
  // true and anything sampling the router in between reads a state that does
  // not exist.
  //
  // The sequence lived in dl_debug as a module-local const. A second caller
  // needed it — the Piano pad, to reach the GUI LAYOUT face — and the choice
  // was to export it and drag that caller through dl_debug's import graph, or
  // to put it where the state already is. It belongs here.
  setFace(console_, stats, guiedit) {
    return this.setFaceName(faceFromFlags(console_, stats, guiedit));
  },

  /* → dr_modes.md#setfacename
   * THE ONE ROUTE INTO A FACE. Every enter/dial/pad path lands here.
   *
   * The old setFace cleared the leaving faces before setting the arriving one,
   * in a fixed order, because two booleans true at once is a state nothing can
   * render. That ordering problem is gone — the face is one value and a single
   * assignment cannot pass through an illegal pair. What remains is the PANEL
   * BOOKKEEPING, which is real: every page hides the panel surface and must
   * restore exactly what was visible before, and only the face that hid them
   * may restore them. */
  setFaceName(face) {
    if (!isFace(face)) face = FACE_PANELS;
    if (!this.masterEnabled) this.toggleAll();
    if (this._face === face) return true;

    const leaving = this._face;
    if (leaving !== FACE_PANELS) this._restorePanels(leaving);

    this._face = face;
    if (face !== FACE_PANELS) this._hidePanels(face);

    if (typeof document !== 'undefined') {
      document.body.classList.toggle('dbg-console', this.masterEnabled && face === 'console');
      document.body.classList.toggle('dbg-stats',   this.masterEnabled && face === 'stats');
      document.body.classList.toggle('dbg-guiedit', this.masterEnabled && face === 'guiedit');
      document.body.classList.toggle('dbg-knobs',   this.masterEnabled && face === FACE_KNOBS);
    }

    try { window._GuiEditor?.setOpen(this.masterEnabled && face === 'guiedit'); } catch (_) {}

    /* → dr_modes.md#knobopen
     * KnobMaster.show() is async — it fetches 37 panel manifests through
     * KnobList, which caches, so only the first open pays. The face is already
     * set before the await, so a frame that lands mid-load draws an empty page
     * rather than the previous face's surface. It binds the keyboard here and
     * unbinds on leave: a global keydown that outlives its page is how a shift
     * held for something else ends up selecting on a page nobody is on. */
    /* → dr_modes.md#unhandled
     * .catch() AND try/catch ARE NOT THE SAME GUARD. show() is async, so a
     * rejection inside it lands after the try block has already returned —
     * the sync catch never sees it and the browser reports an unhandled
     * rejection from a face change. The try covers a throw before the first
     * await; the .catch covers everything after it. Both are needed. */
    if (face === FACE_KNOBS) { try { KnobMaster.show()?.catch?.(() => {}); } catch (_) {} }
    else if (leaving === FACE_KNOBS) {
      /* → dr_modes.md#knobleave
       * CANCEL THE GESTURE BEFORE HIDING. A face can change mid-press — the
       * droplist is reachable while a finger is down — and a tile left in
       * dragStart keeps editing a live knob from a page nobody is on, with the
       * release delivered to a handler that no longer claims it. */
      try { knobsCancel(InDebug); } catch (_) {}
      try { KnobMaster.hide(); } catch (_) {}
    }

    try { window._InAims?.syncDebugPanels(); } catch (_) {}
    try { window._ConsoleView?.sync(); } catch (_) {}
    return true;
  },

  /** Page 1..4. Page 0 (or anything else) is the panel face. */
  gotoPage(n) { return this.setFaceName(faceOfPage(n)); },
  get pageNumber() { return pageNumber(this._face); },
  get pages() { return PAGES; },

  setKnobsMode(on) { return this.setFaceName(on ? FACE_KNOBS : FACE_PANELS); },

  /* → dr_modes.md#panelbookkeeping
   * ONE SNAPSHOT, NOT THREE. There used to be _preConsoleVisible,
   * _preStatsVisible and _preEditVisible, three fields doing one job — and
   * because the faces were booleans, two could be populated at once and the
   * restore took whichever the code path reached first. With one face there is
   * one snapshot, and it belongs to the face that took it. */
  _hidePanels(face) {
    this._preFaceVisible = { face, snap: this.panels.map(p => ({ id: p.id, v: p.visible })) };
    for (const p of this.panels) { p.visible = false; p._chromeDirty = true; }
    try { window._MasterSlider._bounds = null; } catch (_) {}
  },

  _restorePanels(face) {
    const rec = this._preFaceVisible;
    const snap = (rec && rec.face === face) ? rec.snap : null;
    for (const p of this.panels) {
      const s = snap?.find(x => x.id === p.id);
      p.visible = s ? s.v : (!!p._admitted && p.id !== 'selection');
      p._chromeDirty = true;
    }
    this._preFaceVisible = null;
  },

  setConsoleMode(on) { return this.setFaceName(on ? 'console' : FACE_PANELS); },


  setStatsMode(on) { return this.setFaceName(on ? 'stats' : FACE_PANELS); },


  setGuiEditMode(on) { return this.setFaceName(on ? 'guiedit' : FACE_PANELS); },


  _armReveal() {
    Paster.clear('reveal');
    for (const p of this.panels) {
      if (p._admitted) continue;
      if (!PanelPages.shows(p)) continue;    // → dr_modes.md#armreveal
      Paster.enqueue('reveal', p.id, () => {
        p._admitted    = true;
        p._chromeDirty = true;
        this._applyPage();
        PanelTrail.invalidate();
        try { window._InAims?.syncDebugPanels(); } catch (_) {}
      });
    }

    if (!WorkWheel._ready) {
      Paster.enqueue('reveal', 'workWheel:atlas', () => { WorkWheel.prepare(); });
    }
  },

  _applyPage() {
    for (const p of this.panels) {
      if (p.id === 'selection') continue;
      const want = !!p._admitted && PanelPages.shows(p);
      if (p.visible !== want) { p.visible = want; p._chromeDirty = true; }
    }
  },

  onPageChange() {
    this._applyPage();
    PanelTrail.invalidate();
    // → dr_modes.md#onpagechange
    Paster.clear('reveal');
    this._armReveal();
    Paster._armed = null;
    try { window._InAims?.syncDebugPanels(); } catch (_) {}
  },

  repaste() {
    for (const p of this.panels) {
      if (p.id === 'selection' || p.id === 'paster') continue;
      p._admitted    = false;
      p.visible      = false;
      p._chromeDirty = true;
    }
    Paster.ledger = Paster.ledger.filter(r => r.group !== 'reveal');
    Paster._armed = null;
    this._armReveal();
    PanelTrail.invalidate();
    try { window._InAims?.syncDebugPanels(); } catch (_) {}
  },
};
