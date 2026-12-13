# ai_split.js

## file

The `split` verb. Toggles the two-pane transcript, and is the one console method `_hiRecord` calls
after every completed run.

## why

A console PART, not a standalone singleton like `LegendView`. The feed pane needs `this._bytesLedger()`
and `this._log`, which only exist on the assembled console object — so, unlike Legend, this file is
spread into `AiConsole` by the barrel and reads `this` rather than taking every dependency as an
explicit argument.

## feed

Called from `_hiRecord`, the one place a run is known to have completed and saved
(`ai_history.md#split`). Optional-chained there exactly like `_paintHistory?.()` and `_bytesMark?.()`
already are — a session that never opens split pays nothing, because `SplitView.feed` no-ops on an
unmounted pane.
