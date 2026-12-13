# dn_claim

## File

The four ways to claim a press, plus the two things a claim often does on the
way past.

## Why these are named

The original `handleDown` ended twenty-five branches with some combination of
`setPointerCapture`, `preventDefault` and `stopImmediatePropagation`. Which
combination was used at which branch was load-bearing and completely invisible —
you had to read four lines at the bottom of each branch to find out whether the
press had started a gesture or merely fired a verb.

Naming the four combinations makes that visible at the return statement:

| Helper | Capture | preventDefault | stopImmediate | Means |
|---|---|---|---|---|
| `block` | — | yes | — | acted; let others see it |
| `consume` | — | yes | yes | acted; nobody else needs this |
| `claim` | yes | yes | — | a gesture started |
| `claimHard` | yes | yes | yes | a gesture started, exclusively |

Each helper returns `true`, so a stage reads `return claimHard(self, e)`.

## Why `self` and not `this`

The stage functions are free functions but the state lives on `InDebug`, which
is assembled in `in_debug.js` by copying property descriptors from four parts.
`this` inside the original method was that assembled object. Passing it as
`self` keeps the same fields reachable — `pointerId`, `_canvas`, `activePanel`
and the rest — without any stage needing to be a method.

## beginPanelDrag

Twenty lines that appeared **twice**, byte for byte: once in the selection
panel's drag branch and once in the ordinary panel body. Two copies of a
gesture-start that must agree is one copy too many, and nothing in the file said
they were meant to be identical.
