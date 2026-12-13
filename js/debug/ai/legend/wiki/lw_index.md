# lw_index.js

## file

The index of every Hardcore University deep-dive written so far, keyed by verb name. The ONE file
`lg_view.js` dynamically `import()`s, and only on the first HARDCORE tap.

## why

This is the load boundary the whole on-demand law depends on. Nothing on the boot path imports this
file. `lg_view.js` imports it with a dynamic `import()` inside the level-switch handler, the first time
— and only the first time — a person taps HARDCORE. Every deep-dive module this file pulls in is
transitively lazy for exactly that reason: importing this file is what triggers loading them, and
nothing triggers importing this file except a person's own tap.

`check-legend.mjs` proves the other half of that claim: that `lg_view.js` and `lg_page.js` contain no
static reference to this path at all.

A few verbs today, more over time, never faked to look complete. Three entries as of this session —
`touch`, `split`, `legend`, the three verbs built entirely within it, curated honestly rather than
skimmed from older systems this session didn't touch. Every other verb simply has no `hasDeepDive` yet,
and HARDCORE falls back to Normal plus examples for it — never a blank section, never invented prose to
fill the gap.
