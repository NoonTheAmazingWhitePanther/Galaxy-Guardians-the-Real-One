// → bt_buttons.md#file
// @role: PHASE TWO — every DOM button and its wiring. The debug, bench, auto, aims, painting and selection buttons and the closures that sync them

import { PrefsStore } from '../../core/co_prefs-store.js';
import { BootVeil } from '../mn_veil.js';
import { state } from '../../core/co_state.js';
import { AutoTuner } from '../../debug/de_auto-tuner.js';
import { Benchmark } from '../../debug/de_benchmark.js';
import { ConsoleView } from '../../debug/de_console-view.js';
import { DebugRouter } from '../../debug/de_router.js';
import { InAims } from '../../input/in_input.js';
import { SelectionTool } from '../../input/in_selection-tool.js';
import { PaintingButton } from '../../paint/pt_painting-button.js';
import { PaintingState } from '../../paint/pt_painting-state.js';
import { UpdateFeed } from '../../ui/ui_update-feed.js';
import { WarmupFlow } from '../../ui/ui_warmup-flow.js';
export async function bootButtons() {
  const debugBtn = document.getElementById('debug-btn');
  const benchBtn = document.getElementById('bench-btn');
  const benchInfo = document.getElementById('bench-info');
  const autoBtn = document.getElementById('auto-btn');
  const weirdBar = document.getElementById('weird-bar');
  const renderBenchInfo = () => {
    if (!benchInfo) return;
    const info = Benchmark.info;
    if (!info) { benchInfo.classList.remove('on'); benchInfo.innerHTML = ''; return; }
    const imp = info.improvement;
    const impCls = imp > 0 ? 'up' : (imp < 0 ? 'dn' : '');
    const impStr = imp === 0 ? 'Δ0' : (imp > 0 ? `Δ+${imp}` : `Δ${imp}`);
    benchInfo.innerHTML =
      `×${info.runs} · ${info.score}/1000 · <span class="${impCls}">${impStr}</span> · ${info.avgFps}fps` +
      (info.collapsed ? ' · sat' : '');
  };
  const syncBenchVisibility = () => {
    const on = DebugRouter.masterEnabled;
    benchBtn?.classList.toggle('on', on);
    benchInfo?.classList.toggle('on', on && !!Benchmark.info);
    autoBtn?.classList.toggle('on', on);
    weirdBar?.classList.toggle('on', on);
  };

  // → bt_buttons.md#bootbuttons
  if (weirdBar) {
    weirdBar.querySelectorAll('.weird-die').forEach(die => {
      die.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        AutoTuner.rollWeird(+die.dataset.die || 1);
        die.classList.add('rolling');
        setTimeout(() => die.classList.remove('rolling'), 2200);
      }, { passive: false });
    });
  }

  if (debugBtn) {
    if (DebugRouter.masterEnabled) debugBtn.classList.add('active');
    document.body.classList.toggle('dbg-on', DebugRouter.masterEnabled);
    syncBenchVisibility();

    let dbgTimer = null, dbgHeld = false;
    const dbgClearTimer = () => { if (dbgTimer) { clearTimeout(dbgTimer); dbgTimer = null; } };
    debugBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dbgHeld = false;
      dbgTimer = setTimeout(() => {
        if (!DebugRouter.masterEnabled) return;
        dbgHeld = true;
        ConsoleView.toggleMode();
        debugBtn.classList.add('mode-flash');
        setTimeout(() => debugBtn.classList.remove('mode-flash'), 200);
      }, 600);
    }, { passive: false });
    debugBtn.addEventListener('pointerup', (e) => {
      e.preventDefault();
      dbgClearTimer();
      if (!dbgHeld) {
        DebugRouter.toggleAll();
        debugBtn.classList.toggle('active', DebugRouter.masterEnabled);
        ConsoleView.sync();
        renderBenchInfo();
        syncBenchVisibility();
      }
      dbgHeld = false;
    }, { passive: false });
    debugBtn.addEventListener('pointerleave', () => { dbgClearTimer(); dbgHeld = false; });
    debugBtn.addEventListener('pointercancel', () => { dbgClearTimer(); dbgHeld = false; });
  }

  if (benchBtn) {
    const idleLabel = 'BEST PREFERENCES';
    Benchmark._onStatus = (status) => {
      benchBtn.textContent = Benchmark.running ? status : idleLabel;
      benchBtn.classList.toggle('busy', Benchmark.running);
    };
    benchBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (Benchmark.running) return;
      Benchmark.run().then(() => {
        benchBtn.textContent = Benchmark.status;
        renderBenchInfo();
        syncBenchVisibility();
        setTimeout(() => { benchBtn.textContent = idleLabel; benchBtn.classList.remove('busy'); }, 2500);
      });
    }, { passive: false });
  }

  Benchmark.load().then(() => { renderBenchInfo(); syncBenchVisibility(); });
  BootVeil.step('buttons');

  PrefsStore.init();
  BootVeil.step('prefs');
  try { DebugRouter.clampAllToViewport(); } catch (_) {}
  try {
    const cs   = getComputedStyle(document.documentElement);
    const cell = parseFloat(cs.getPropertyValue('--pad-size')) || 44;
    const gap  = parseFloat(cs.getPropertyValue('--grid-gap')) || 6;
    const safe = parseFloat(cs.getPropertyValue('--safe')) || 16;
    const cols = Math.max(1, Math.floor((window.innerWidth  - safe * 2 + gap) / (cell + gap)));
    const rows = Math.max(1, Math.floor((window.innerHeight - safe * 2 + gap) / (cell + gap)));
    document.documentElement.style.setProperty('--grid-cols', cols);
    document.documentElement.style.setProperty('--grid-rows', rows);
  } catch (_) {}
  BootVeil.step('grid');

  {
    const selPanel = DebugRouter.panels.find(p => p.id === 'selection');
    if (selPanel) {
      selPanel.pinned = false;
      selPanel.visible = false;
      if (window._TuningLayer) window._TuningLayer.remove(selPanel);
    }
  }

  UpdateFeed.push('UPDATE BAR ONLINE');
  WarmupFlow.start();

  window._InAims = InAims;

  const aimsBtn = document.getElementById('aims-btn');
  if (aimsBtn) {
    let aimsTimer = null, aimsHeld = false;
    const aimsClearTimer = () => { if (aimsTimer) { clearTimeout(aimsTimer); aimsTimer = null; } };
    const aimsSyncTitle = () => {
      const state = InAims.enabled ? 'ON' : 'OFF';
      aimsBtn.title = `Toggle AIMS Input — ${state}, profile: ${InAims.mode.toUpperCase()} (hold to cycle profile)`;
    };
    aimsBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      aimsHeld = false;
      aimsTimer = setTimeout(() => {
        if (!InAims.enabled) return;
        aimsHeld = true;
        InAims.cycleProfile();
        aimsSyncTitle();
        aimsBtn.classList.add('mode-flash');
        setTimeout(() => aimsBtn.classList.remove('mode-flash'), 200);
      }, 600);
    }, { passive: false });
    aimsBtn.addEventListener('pointerup', (e) => {
      e.preventDefault();
      aimsClearTimer();
      if (!aimsHeld) {
        if (InAims.enabled) InAims.disable();
        else InAims.enable();
        aimsBtn.classList.toggle('active', InAims.enabled);
        aimsSyncTitle();
      }
      aimsHeld = false;
    }, { passive: false });
    aimsBtn.addEventListener('pointerleave', () => { aimsClearTimer(); aimsHeld = false; });
    aimsBtn.addEventListener('pointercancel', () => { aimsClearTimer(); aimsHeld = false; });
    aimsSyncTitle();
  }

  BootVeil.step('aims');
  PaintingButton.init();
  const paintingBtn = document.getElementById('painting-btn');
  if (paintingBtn) {
    paintingBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      PaintingState.toggle();
      PaintingButton.update();
    }, { passive: false });
  }

  const selectionBtn = document.getElementById('selection-btn');
  if (selectionBtn) {
    let selTimer = null, selHeld = false;
    const selClearTimer = () => { if (selTimer) { clearTimeout(selTimer); selTimer = null; } };
    const selSync = () => {
      selectionBtn.classList.toggle('active', SelectionTool.enabled);
      selectionBtn.textContent = SelectionTool.icon;
    };
    const selResetOthers = () => {
      try {
        if (DebugRouter.masterEnabled) {
          DebugRouter.toggleAll();
          debugBtn?.classList.toggle('active', DebugRouter.masterEnabled);
          ConsoleView.sync();
          renderBenchInfo();
          syncBenchVisibility();
        }
      } catch (_) {}
      try {
        if (PaintingState.enabled) { PaintingState.toggle(); PaintingButton.update(); }
      } catch (_) {}
      try {
        if (AutoTuner.enabled) {
          AutoTuner.toggle();
          // → bt_buttons.md#selresetothers
          autoBtn?.classList.remove('engaged');
        }
      } catch (_) {}
      try { Benchmark.stop(); } catch (_) {}
    };
    selectionBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      selHeld = false;
      selTimer = setTimeout(() => {
        if (!SelectionTool.enabled) return;
        selHeld = true;
        SelectionTool.cycleMode();
        selSync();
      }, 600);
    }, { passive: false });
    selectionBtn.addEventListener('pointerup', (e) => {
      e.preventDefault();
      selClearTimer();
      if (!selHeld) {
        const on = SelectionTool.toggle();
        if (on) selResetOthers();
        selSync();
      }
      selHeld = false;
    }, { passive: false });
    selectionBtn.addEventListener('pointerleave', () => { selClearTimer(); selHeld = false; });
    selectionBtn.addEventListener('pointercancel', () => { selClearTimer(); selHeld = false; });
    selSync();
  }

  BootVeil.step('selection');
}
