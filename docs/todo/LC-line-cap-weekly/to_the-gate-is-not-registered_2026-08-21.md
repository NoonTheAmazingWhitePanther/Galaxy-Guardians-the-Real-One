# THE GATE IS NOT REGISTERED — an unrun gate is not a gate

*section `LC · THE 400-LINE LAW HAS A GATE NOW (SYANIN 1.007)` · opened 2026-08-21 · this is move zero and it is not optional*

`scripts/check-line-cap.mjs` exists, runs clean three times consecutively,
and fires all three of its mutations. **Nothing calls it.** It is not in
`package.json`, not in THE CHECK, and not in any recipe. A gate that has to
be remembered is a readme with a shebang, and a readme with a shebang is what
the 400-line law already was.

- [ ] **Register it in `package.json`.** Two rows beside the existing ones:
  `"check:lines": "node scripts/check-line-cap.mjs"` and
  `"check:lines:mutate": "node scripts/check-line-cap.mjs --mutate"`.
  The mutate row is not decoration — every other gate here has one, and the
  W.17 lesson was five inert mutations found in a single session because
  nobody had a cheap way to ask.

- [ ] **Add it to THE CHECK.** The `"check"` chain currently runs five gates.
  This one is static, deterministic and sub-second, which is the exact
  profile THE CHECK is for. It appends; it does not reorder anything.

- [ ] **While there: `package.json` still says `"name": "flying-green"` and
  `"version": "1.2.0"`.** Era 4 renamed the repo, the license, the ordinal
  and the docs. This file was missed. `"version"` here is not `js/core/co_version.js`
  and must never be read as if it were — but a stale name in the one file
  every gate depends on is the kind of thing that reads as correct until the
  day it does not.

**Closes when** `npm run check` fails on `js/debug/ai/ai_world.js` without anyone typing
the gate's name.

---

## verdict

*Filled at close, then rename this file so it ends in .done.md*
