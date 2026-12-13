# lw_knob.js

## file

Hardcore University deep-dive for the `knob` verb. Lazy-loaded content, never on the boot path.

## why

Copied in, not referenced out (`lg_page.md#ondemand`). Read directly from `ai_gui.js` — no doc exists
for this verb. Confirmed `cmd_knob`'s read path calls `ManualOverrides.get()` before writing about it
— the same chokepoint the gain tree hooks (`gv_gain.md#apply`).
