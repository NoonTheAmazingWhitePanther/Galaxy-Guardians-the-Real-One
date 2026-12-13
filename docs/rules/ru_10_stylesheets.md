# ru_10 — stylesheets

`styles.css` is an **output**. The source is `css/`.

## The law
1. Edit a part under `css/`, never `styles.css`. It opens with a `@gg-built`
   banner because someone will try.
2. `css/_order.txt` is the only authority on cascade order. Alphabetical would
   put `buttons/` before `base/`, and cascade is order-dependent.
3. `css/_baseline.sha256` is the hash of the pristine hand-written sheet.
   A build that does not match it **changed a rule**. If that was intended,
   bump the baseline in the same commit and say what changed.
4. One `@gg-stamp` block per file, at the head. A second is a FAIL, not a
   second removal — otherwise a stamp becomes somewhere a rule can hide.
5. One `<link>`, not twenty-four. The reference device is a $100 phone and a
   link tag is a round trip. The parts are a source layout, not a load plan.

## Siblings
A `.css` sibling exists for a `.js` that **owns style** — 71 of 453 do. This is
a Canvas 2D engine and most modules never will. Do not extend the `.md` sibling
law to 1:1 here; 382 empty files is a cost every generator pays forever.

## Injected stylesheets
Four modules build a `<style>` element. Their CSS lives in `css/widgets/` and is
written back into the JS literal by `gen-css-inject.mjs`. **Not fetched** — a
fetch turns synchronous injection into async and can flash the console overlay
unstyled.

A file containing a backtick, a backslash or `${` is refused by the build rather
than escaped. Escaping would put a difference between the file and the literal
that the gate would then have to undo to compare, and a comparison that
transforms its inputs is not a comparison.

## The scaffold clause
`check-css-extracted` holds two copies of four stylesheets identical. That is a
declared, temporary state. **A gate whose success condition is its own
retirement**: when the literals stop being hand-written it comes down. Until
then it is what makes a forbidden state merely temporary. Never leave a copy
that nothing checks.

## Order of operations at close
`gen-css.mjs` → `gen-css-inject.mjs` → `check-css-identity` →
`check-css-extracted`. Building after checking proves the previous build.
