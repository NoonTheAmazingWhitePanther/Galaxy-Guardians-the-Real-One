# ma_page-contexts

## File

**A context owns a screen. A mode never does.**

Eight contexts, each with exactly one Default that cannot be removed. A mode
names a page inside a context; when that page is gone, or was never there, the
fall is to **that context's own Default** and never to a global one.

Sole producer of `PAGES`. Zero imports — deliberately.

## Why zero imports

The resolver is data plus arithmetic. The live state it resolves against
(`GuiModeMap`, `SelectionTool`, `InAims`, `AimsProfiles`) is read by the
materializer, which already holds those imports.

A context table that reached into the input layer would have dragged it into the
editor and could have joined the standing `gv_overrides` ↔ `gv_render-path`
cycle — a near-miss three times in one session already. **A leaf with no imports
cannot join a cycle at all.** That is not tidiness, it is the safety property.

## The eight

| context | Default | enter | modes |
|---|---|---|---|
| debug | `ctx-debug` *(new)* | mode | panels, console, stats |
| global | `normal` | mode | — |
| painting | `painting` | mode | — |
| selection | `ctx-selection` *(new)* | mode | box, polygon, pointer |
| inaims | `ctx-inaims` *(new)* | mode | trackpad, joystick, offset |
| piano | `fps-piano` | button | — |
| ai | `ctx-ai` *(new)* | button | — |
| todo | `ctx-todo` *(new)* | button | — |

`enter` is not decoration. A context entered by **mode** can be put on screen by
the world changing underneath the user. A context entered by **button** can only
ever be reached deliberately, so its Default is never a surprise and a missing
mode page inside it is never a silent fallback.

## Five contexts kept the page they already had

Layout books are keyed by page id in `localStorage` — `gg-gui-layouts-v1:P` is
an object whose keys are these strings. Renaming `painting` to
`painting-default` for symmetry does not move a layout, it **orphans** one, and
the user opens a page they arranged and finds it empty.

So a context with one natural page adopts **that** page as its Default, and a
new Default is minted only where several mode pages exist and none is the honest
fallback. **Zero renames. Five new ids. No saved layout moves.**

## Debug's GUI-LAYOUT face has no page and gets none

`GUI_EDIT` is in the materializer's `STAND_DOWN` set — the live layout is torn
down while the editor is open, because the editor **is** the screen there. A page
declared for it could never resolve, and a page that can never resolve is worse
than no page.

## The three roles

| role | bound to | removable |
|---|---|---|
| `default` | its context | **never** |
| `mode` | a mode key | yes — falls back to the Default |
| `free` | nothing | yes |

Removable iff it is not its context's Default. One rule, no table of exceptions,
and answerable from the page's own declaration — which is why every page carries
its context rather than being grouped under one.

## Free pages

Bound to no mode, so something has to hold one open, and the opener is a
droplist button. An open free page **wins** over mode resolution: the user asked
for it by name, and a mode change underneath is not an argument for taking it
away. One at a time — two free pages both claiming the screen is a question with
no answer, and a stack would need a way back out that no button provides.

Free pages still stand down for `STARTUP`, `GUI_EDIT` and the rest. Those are not
modes competing for the screen; they are the screen being unavailable.

## PAGES is one array, refilled in place, never replaced

Three modules import it by binding — `ge_shell`, `ge_layout`, `ge_render`. A
fresh array on every add leaves all three holding the book as it was at import,
so a page the user added exists everywhere except on screen.

`pages()` returns **this same array**, not a copy. A defensive copy would be a
second producer of one signature (ru_08), and the gate fails on it.

## removePage removes the declaration only

The layout book belongs to the editor and this module does not import it. The
caller is handed `archiveAs` and files the layout itself (ru_03 — nothing is
deleted, only archived). A removal that quietly dropped a layout would be the
one destructive act in a system whose entire point is that the user's
arrangement survives.

`addPage` and `removePage` never throw. Both are reached from a droplist tap,
and a throw there is swallowed by the widget guard, which reads as a dead button.

## What it replaced

`SEL_PAGE` and `AIMS_PAGE` in `gm_util.js` are **deleted, not moved.** They were
a second statement of which page a mode names — the first being the page list
itself — and the two could disagree with nothing noticing.

`_defaultLayout` stopped reading the id for the letters `sel-`. That worked only
while every selection page happened to be spelled that way; `ctx-selection` is
not, and would have opened with the wrong buttons.

## Behaviour change worth watching on the device

InAims with an unrecognised profile used to return `'normal'` — the **global**
context's screen appearing while InAims is on. It now returns `ctx-inaims`.

## Not built

Nothing calls `addPage`, `removePage` or `FreePages.toggle`. The machinery
exists and no thumb reaches it. Half a control is worse than none.

## Gate

`scripts/check-page-contexts.mjs` — 70 PASS / 0 FAIL, three consecutive,
7/7 mutations fire.
