# lw_carry.js

## file

Hardcore University deep-dive for the `carry` verb. Lazy-loaded content, never on the boot path.

## why

Copied in, not referenced out (`lg_page.md#ondemand`). Grounded directly: `cmd_carry` calls
`this._carryPanel`, which is `cy_panel.js`'s wrapper around `carryChunks`/`carryJoin` from
`cy_chunk.js` — the exact split/rejoin machinery this session proved with 12 assertions while fixing
the history export. `carryShellIsTrapped()` was read directly before writing this.
