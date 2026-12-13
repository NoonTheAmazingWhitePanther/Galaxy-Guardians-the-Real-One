# lw_ab.js

## file

Hardcore University deep-dive for the `ab` verb. Lazy-loaded content, never on the boot path.

## why

Copied in, not referenced out (`lg_page.md#ondemand`). Read directly from `ai_stats.js` — no doc
exists for this verb. Fixed a real bug in this file this session while grounding this entry: the
restore-value capture read `ManualOverrides.get()` (gained) instead of `.base()`, which would have
permanently baked a live gain multiplier into the base value. Proven, fixed, proven again, and covered
by a permanent claim in `check-gain.mjs`.
