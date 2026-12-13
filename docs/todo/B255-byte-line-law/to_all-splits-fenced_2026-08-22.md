# ALL SPLIT REFACTORS ARE FENCED — ruled 2026-08-22

*section `B255 · ONE BYTE PER FILE, ONE BYTE PER MAP (SYANIN 1.007)` · opened 2026-08-22 · evidence class GATE*

**The ruling, in Noon's words:** *fence all refactors for split files.*

**The reason it is correct.** ru_13 separates arrangement from angle. A split
rearranges V1 thinking; it does not produce V2 thinking. Splitting now under
a 400 law that may become a 255 law means every seam cut this week is cut
against a cap that might not survive the ruling — and a seam cut twice is a
file split twice.

**Splitting is cheap to defer and expensive to redo. Fencing is one line.**

- [x] `js/debug/ai/ai_world.js` — 537. Insert at line 3:
  `// @fence split held — V2 thinking is not complete, and a split is arrangement not angle (ru_13)`
- [x] `js/debug/de_benchmark.js` — 521. Insert at line 3:
  `// @fence recreation not refactor — the ladder is slated to be rebuilt whole, never split`

**Verified in a throwaway copy of the tree:**

    FAIL 0   over-but-unenforced 2   fenced 2   near 4   wide 2

`js/` is green under the 400 law for the first time since `ai_world.js`
crossed. It is green **by fence, not by work**, and that distinction is why
fenced files print on every clean run — a fence that stops being visible
stops being a decision and becomes the shape of the tree.

**This supersedes `LC-line-cap-weekly` items 2 and 3.** The `ai_world` split
and the `ai_prime` constants extraction are both REFACTOR class and both now
held. What survives from that folder: register the gates, and the weekly run
itself.

**A fence is not forever and must not become forever.** Standing review: any
fence still standing after three consecutive weekly checkups gets re-argued
or gets a bar.

---

## verdict

*Filled at close, then rename this file so it ends in .done.md*
