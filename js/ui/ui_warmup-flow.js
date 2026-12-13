// → ui_warmup-flow.md#file
// @role: THE DAILY PHYSICAL — the boot warm-up offer and its three staged depths. Yes clears the slate first, every button and satellite off, so the measurement sees the sim and not the UI

import { UpdatePop }   from './ui_update-pop.js';
import { Benchmark }   from '../debug/de_benchmark.js';
import { DebugRouter } from '../debug/de_router.js';
import { TuningLayer } from '../tuning/tu_tuning-layer.js';
import { PaintingState } from '../paint/pt_painting-state.js';
import { PaintingButton } from '../paint/pt_painting-button.js';
import { SelectionTool } from '../input/in_selection-tool.js';

// → ui_warmup-flow.md#warmupflow

export const WarmupFlow = {
  _ran: false,

  async start() {
    if (this._ran || Benchmark.running) return;
    this._ran = true;

    // → ui_warmup-flow.md#start
    const answer = await UpdatePop.ask(
      'Hi Captain. We are always updating. A benchmark to warm up the system?',
      ['Yes', 'Skip'],
      { timeoutMs: 5000 }
    );
    if (answer !== 'Yes') return;

    this._cleanSlate();

    const modes = ['WAKEUP', 'MODERATION', 'FULL'];
    const pick = await UpdatePop.choose(
      ['Wakeup · 1 min', 'Moderation · 3 min', 'Full · 5 min'],
      { countdownSec: 5 }
    );

    let ranAny = false;
    try {
      if (pick !== null) {
        await Benchmark.run({ mode: modes[pick] });
        ranAny = true;
      }
    } finally {
      TuningLayer.resume();
    }

    UpdatePop.pop(ranAny
      ? '✨ Warm-up complete — governor standards raised for today.'
      : 'Physical postponed. The governors keep yesterday\u2019s standards.');
  },

  _cleanSlate() {
    try { window._InAims?.disable?.(); } catch (_) {}
    try { PaintingState.set(false); PaintingButton.update?.(); } catch (_) {}
    try { if (SelectionTool.enabled) SelectionTool.toggle?.(); SelectionTool.enabled = false; } catch (_) {}
    // → ui_warmup-flow.md#cleanslate
    try { DebugRouter.setMaster(false); } catch (_) {}
    try { TuningLayer.suspend(); } catch (_) {}
  },
};

if (typeof window !== 'undefined') window.WarmupFlow = WarmupFlow;
