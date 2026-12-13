// → dl_system.md#file
// @role: BENCHMARK, INFO, AI CONSOLE, FPS PIANO, WHEEL, PORT, CHECKLIST, LOADED, BATTERY — the system row

import { InDroplist } from './dl_core.js';

// → dl_system.md#section
InDroplist.section('SYSTEM');

// → dl_system.md#piano-page-door
// HOLD TAKES YOU TO THE PAGE. dl_core.cycleMode already tries `hold()` before
// anything else, so this needs no new gesture and no change to the
// materializer — the door was already cut, nothing had walked through it.
//
// LATE-BOUND THROUGH WINDOW, LIKE EVERYTHING ELSE THIS FILE TOUCHES. The first
// build imported the editor and the face helper directly, and that took
// dl_system — which was clean — onto a path into the pre-existing gv_overrides
// / gv_render-path cycle. Every other reach in this file is window._FpsPiano,
// window._AiConsole, window._CheckList; the convention was already here.
//
// THE ORDER IS DELIBERATE. The GUI LAYOUT face is entered FIRST, because the
// editor renders when it opens and a page set before that is a page number
// nothing reads. setFace lives on the router, which owns the state, so the
// sequence has one producer and this is a call rather than a copy.
const _toPianoPage = () => {
  const R = (typeof window !== 'undefined') ? window._DebugRouter : null;
  const G = (typeof window !== 'undefined') ? window._GuiEditor : null;
  if (!R?.setFaceName || !G?.gotoPage) return false;
  try {
    R.setFaceName('guiedit');
    return G.gotoPage('fps-piano');
  } catch (_) { return false; }
};

// → dl_system.md#piano-tab-entry
// FOUR REAL BUTTONS, ONE PER TAB. Each is placeable anywhere, not only on the
// Piano page, and each reads its own lit state from the Piano rather than from
// a copy — `state()` asks FpsPiano which tab is live, so a tab changed by
// touching the strip lights the pad and a tab changed by the pad lights the
// strip. One producer of "which tab", which is PS.tab.
//
// TAPPING SELECTS THE TAB AND OPENS THE PIANO IF IT IS SHUT, because a tab
// button that selected an invisible tab would do nothing visible and read as
// broken. It never CLOSES the Piano: closing is the FPS PIANO pad's job and a
// button with two jobs has none.
const _pianoTab = (id, name, glyph, desc) => ({
  id: `piano-${id}`, name, glyph, kind: 'toggle', directional: false,
  probe: () => typeof window._FpsPiano?.setTab === 'function',
  desc,
  state: () => !!window._FpsPiano?.isOpen && window._FpsPiano?.tab === id,
  fn() {
    const P = window._FpsPiano;
    if (!P) return;
    P.setTab(id);
    if (!P.isOpen) P.open();
  },
  hold: _toPianoPage,
});

InDroplist.register({
  id: 'benchmark', name: 'BENCHMARK', glyph: '\ud83c\udfc1', kind: 'toggle', directional: false,
  desc: 'Open the three benchmark popups \u2014 THE AUTOMATIC, THE WEIRD dice, BEST PREFERENCES (with its ledger). Tap again to close them.',
  // → dl_system.md#probe
  probe: () => false,
  note: 'Bypassed \u2014 ownership conflict with syncBenchVisibility(); awaiting the Benchmark/Automate rebuild.',
  state: () => !!document.getElementById('auto-btn')?.classList.contains('on'),
  fn() {
    // → dl_system.md#fn
    const ids = ['auto-btn', 'weird-bar', 'bench-btn', 'bench-info'];
    const on = !document.getElementById('auto-btn')?.classList.contains('on');
    for (const id of ids) document.getElementById(id)?.classList.toggle('on', on);
  },
});

InDroplist.register({
  id: 'info', name: 'INFORMATION', glyph: '\u2139\ufe0f', kind: 'toggle', directional: false,
  probe: () => typeof window._GuiModeMap?._hideInfo === 'function'
            && typeof window._GuiModeMap?._syncInfoBtn === 'function',
  desc: 'Toggle Information Mode \u2014 tap anything and it explains itself.',
  state: () => !!(window._GuiModeMap && window._GuiModeMap.infoOn),
  fn() {
    const m = window._GuiModeMap;
    if (!m) return;
    m.infoOn = !m.infoOn;
    if (!m.infoOn) m._hideInfo();
    m._syncInfoBtn();
  },
});

InDroplist.register({
  // → dl_system.md#name-vs-id
  // THE ID DOES NOT MOVE. 'ai-console' is a droplist address like any other —
  // renaming it would orphan a saved layout that references this entry, the
  // exact ru_11 failure the deeper ai_/gg- rename was held back for. Only
  // `name`, the label a person actually reads in the menu, changes.
  id: 'ai-console', name: 'HANDY BOT', glyph: '\uD83E\uDD16', kind: 'toggle', directional: false,
  probe: () => typeof window._AiConsole?.toggle === 'function',
  desc: 'Chat box with a prompt line and piano-key commands \u2014 measure the engine and copy the answer back.',
  state: () => !!window._AiConsole?.isOpen,
  fn() { window._AiConsole?.toggle(); },
});

// → dl_system.md#piano-section
// THE PIANO OWNS A SECTION OF ITS OWN. Nine entries — a four-face pad, four tab
// buttons and five sections — is more than the SYSTEM heading can carry without
// burying the six things that were there first.
InDroplist.section('FPS PIANO');

// → dl_system.md#fps-piano
// THE PAD IS NOW A FOUR-FACE DIAL, the same shape DEBUG has: 1x1 toggles the
// window, grown 2x2 it shows the four tabs as faces and dials them by radio.
// The tabs were already four states of one window; they were only ever
// unreachable because nothing outside the Piano could name them.
//
// HOLD GOES TO THE PAGE, not to the next tab. cycleMode tries `hold()` first
// and stops there when it returns true, so the ungrown pad's long press is the
// page door. Holding a specific FACE on a grown pad still dials that face —
// that path is dialMode and never reaches cycleMode.
InDroplist.register({
  id: 'fps-piano', name: 'FPS PIANO', glyph: '\ud83c\udfb9', kind: 'modes', directional: false,
  probe: () => typeof window._FpsPiano?.toggle === 'function',
  desc: 'The FPS Piano \u2014 per-phase frame cost as keys. 1\u00d71: toggle. Grown 2\u00d72: the four tabs, radio. HOLD: the Piano page in the GUI layout editor.',
  state: () => !!window._FpsPiano?.isOpen,       // → dl_system.md#state
  fn() { window._FpsPiano?.toggle(); },
  hold: _toPianoPage,
  modes: [
    { id: 'fps',     name: 'FRAMES',  glyph: '\ud83c\udfac',
      desc: 'The frame clock \u2014 the only tab with controls: the rate ladder, AUTO, the alpha strip.',
      state:  () => !!window._FpsPiano?.isOpen && window._FpsPiano?.tab === 'fps',
      dialed: () => window._FpsPiano?.tab === 'fps',
      dial()  { window._FpsPiano?.setTab('fps'); },
      enter() { window._FpsPiano?.setTab('fps'); if (!window._FpsPiano?.isOpen) window._FpsPiano?.open(); } },
    { id: 'physics', name: 'PHYSICS', glyph: '\u269b\ufe0f',
      desc: 'The sim clock \u2014 steps, live, cache. A reader: nothing here is settable.',
      state:  () => !!window._FpsPiano?.isOpen && window._FpsPiano?.tab === 'physics',
      dialed: () => window._FpsPiano?.tab === 'physics',
      dial()  { window._FpsPiano?.setTab('physics'); },
      enter() { window._FpsPiano?.setTab('physics'); if (!window._FpsPiano?.isOpen) window._FpsPiano?.open(); } },
    { id: 'input',   name: 'INPUT',   glyph: '\ud83d\udc46',
      desc: 'The pointer clock \u2014 delivered, passed, down. A reader.',
      state:  () => !!window._FpsPiano?.isOpen && window._FpsPiano?.tab === 'input',
      dialed: () => window._FpsPiano?.tab === 'input',
      dial()  { window._FpsPiano?.setTab('input'); },
      enter() { window._FpsPiano?.setTab('input'); if (!window._FpsPiano?.isOpen) window._FpsPiano?.open(); } },
    { id: 'texture', name: 'TEXTURE', glyph: '\ud83c\udfa8',
      desc: 'The buffer clock \u2014 tween, alpha, ring. A reader.',
      state:  () => !!window._FpsPiano?.isOpen && window._FpsPiano?.tab === 'texture',
      dialed: () => window._FpsPiano?.tab === 'texture',
      dial()  { window._FpsPiano?.setTab('texture'); },
      enter() { window._FpsPiano?.setTab('texture'); if (!window._FpsPiano?.isOpen) window._FpsPiano?.open(); } },
  ],
});

InDroplist.register(_pianoTab('fps', 'FRAMES', '\ud83c\udfac',
  'The Piano\u2019s FRAMES tab \u2014 the rate ladder, AUTO, the alpha strip. Tap selects it and opens the Piano if shut. HOLD: the Piano page.'));
InDroplist.register(_pianoTab('physics', 'PHYSICS', '\u269b\ufe0f',
  'The Piano\u2019s PHYSICS tab \u2014 the sim clock: steps, live, cache. HOLD: the Piano page.'));
InDroplist.register(_pianoTab('input', 'INPUT', '\ud83d\udc46',
  'The Piano\u2019s INPUT tab \u2014 the pointer clock: delivered, passed, down. HOLD: the Piano page.'));
InDroplist.register(_pianoTab('texture', 'TEXTURE', '\ud83c\udfa8',
  'The Piano\u2019s TEXTURE tab \u2014 the buffer clock: tween, alpha, ring. HOLD: the Piano page.'));

// → dl_system.md#piano-sections
// THE SECTIONS, AS PLACEABLE VIEWS. kind 'view' is the same shape WORK WHEEL
// and PANEL PORT already use: no fn, no state — the materializer hands it a
// canvas and the surface paints itself. A section with an fn would be a button
// that also draws, and the editor has no way to show both.
//
// THE LIST IS NOT WRITTEN OUT HERE. It is read from PianoPort.SECTIONS through
// window, so adding a section is one edit in fp_port.js rather than two that
// can disagree. Late-bound like everything else in this file, and registered
// from a static copy of the ids because registration happens at import time,
// before any module has published itself.
for (const s of [
  ['board',   'PIANO KEYS', '\u2b1b', 'The key board alone \u2014 one box per screen frame, sub-cells per sim step. Reads the same frames the Piano does.'],
  ['header',  'PIANO HEAD', '\u2263', 'The FPS readout row \u2014 target, real, panel, the beat.'],
  ['physics', 'SIM CLOCK',  '\u269b\ufe0f', 'The PHYSICS reader \u2014 steps, live, cache. Read-only, and readable beside the other clocks rather than instead of them.'],
  ['input',   'PTR CLOCK',  '\ud83d\udc46', 'The INPUT reader \u2014 delivered, passed, down. Read-only.'],
  ['texture', 'BUF CLOCK',  '\ud83c\udfa8', 'The TEXTURE reader \u2014 tween, alpha, ring. Read-only.'],
]) {
  const [id, name, glyph, desc] = s;
  InDroplist.register({
    id: `piano:${id}`, name, glyph, kind: 'view', directional: false,
    probe: () => typeof window._PianoPort?.claim === 'function'
              && typeof window._PianoPort?.render === 'function',
    desc,
    hold: _toPianoPage,
  });
}


// → dl_system.md#flow-sections
// THE FLOW SECTIONS. Registered here for the same reason the Piano's are: an id
// a default layout names must be an id the app can resolve, and check-widget-ids
// caught these UNREGISTERED on the first run after they were placed — the same
// gate that caught piano-frames/piano-fps. A layout naming an id nothing has
// registered draws an empty cell and reports nothing.
//
// NO `hold`. The Piano sections long-press to the Piano page because the Piano
// has a window elsewhere to come back from. The Flow context is entered by
// button and has exactly one page; a long-press that took you to the page you
// are already on is a control that does nothing, and this project has a ruling
// about half a control.
for (const s of [
  ['graph',   'FLOW GRAPH', '\u26d3\ufe0f', 'THE FRAME AS BOXES AND ROUTES \u2014 every probed step of the loop in the order the loop takes it, filled by its share of the paint window. A gated step that did not run draws as a bypassed route, never as a cheap box.'],
  ['verdict', 'FLOW SAYS',  '\u2696\ufe0f', 'ONE SENTENCE \u2014 fluid or stalling, by how much, which box, and how many milliseconds have to come off it for the frame to fit. Refuses to name a stall in a frame that finished on time.'],
]) {
  const [id, name, glyph, desc] = s;
  InDroplist.register({
    id: `flow:${id}`, name, glyph, kind: 'view', directional: false,
    probe: () => typeof window._FlowPort?.claim === 'function'
              && typeof window._FlowPort?.render === 'function',
    desc,
  });
}


InDroplist.section('SYSTEM');

InDroplist.register({
  id: 'wheel', name: 'WORK WHEEL', glyph: '\u2699\ufe0f', kind: 'view', directional: false,
  probe: () => typeof window._WorkWheel?.claim === 'function'
            && typeof window._WorkWheel?.render === 'function',
  desc: 'THE WORK WHEEL \u2014 see one wheel, the pipeline is clean; see two, it isn\u2019t. A live frame-integrity meter you can place anywhere and size freely.',
});

InDroplist.register({
  id: 'port', name: 'PANEL PORT', glyph: '\u25a6', kind: 'view', directional: false,
  probe: () => typeof window._PanelPort?.claim === 'function'
            && typeof window._PanelPort?.render === 'function',
  desc: 'THE PANEL PORT \u2014 a scaleable window that carries real debug panels inside an HTML cell. Place it, size it, and every panel it holds leaves the sky and lives here instead.',
});

InDroplist.register({
  id: 'checklist', name: 'RUN CHECKS', glyph: '\u2611', kind: 'toggle', directional: false,
  probe: () => typeof window._CheckList?.toggle === 'function',
  state: () => !!window._CheckList?.isOpen,
  fn: () => { window._CheckList?.toggle?.(); },
  desc: 'RUN CHECKS \u2014 the session\u2019s TODO, in the app, while it runs. Tick what you have seen; a ticked item strikes through. Always filled, never stale.',
});

InDroplist.register({
  id: 'loaded', name: 'LOADED', glyph: '\u23f3', kind: 'action', directional: false,
  probe: () => typeof window._BootBadge?.show === 'function',
  desc: 'Is the page FULLY loaded? Reads the Paster conveyor, not the boot veil (the veil lifts on a 10s dead-man timer \u2014 it means "ten seconds passed", not "everything arrived"). \u23f3 waiting \u00b7 \u2705 all in \u00b7 \u26a0\ufe0f some failed \u00b7 \u00b7 nothing enqueued. HOLD for the boot ledger.',
  face: () => { try { return window._BootBadge?.face(); } catch (_) { return '\u23f3'; } },
  hold: () => { try { return window._BootBadge?.show(); } catch (_) { return false; } },
  fn() { window._BootBadge?.say(); },
});

InDroplist.register({
  id: 'battery', name: 'BATTERY', glyph: '\ud83d\udd0b', kind: 'action', directional: false,
  probe: () => typeof window._BatteryBadge?.show === 'function',
  desc: 'Charge % and charging state. HOLD for detail and time-to-full/empty. NOT a power meter \u2014 the browser reports a percentage only, never watts.',
  face: () => { try { return window._BatteryBadge?.face(); } catch (_) { return '\ud83d\udd0b'; } },
  hold: () => { try { return window._BatteryBadge?.show(); } catch (_) { return false; } },
  fn() { window._BatteryBadge?.say(); },
});

InDroplist.register({
  id: 'memory', name: 'MEMORY', glyph: '\ud83e\udde0', kind: 'toggle', directional: false,
  // → dl_system.md#memory
  // THE PROBE IS THE KNOB. There is no MemProbe.toggle() to reach for: the
  // census is armed by the one knob every other surface reads, so the button,
  // the panel row and a recipe line are three doors onto one state and cannot
  // disagree about whether it is on.
  probe: () => typeof window.MemProbe?.sample === 'function',
  desc: 'THE MEMORY CENSUS \u2014 every byte held, split by how the number is obtained. GRAPHICS, BUFFERS and VAULT are exact; LISTS is a declared per-item estimate; the remainder against the JS heap is printed as UNACCOUNTED rather than absorbed. Off by default and free while off.',
  state: () => (window._ManualOverrides?.get('memProbeOn', 0) ?? 0) >= 1,
  fn() {
    const M = window._ManualOverrides;
    if (!M) return;
    M.set('memProbeOn', M.get('memProbeOn', 0) >= 1 ? 0 : 1);
  },
});
