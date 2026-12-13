# The exit code is not the finding

`check-free-names-ast` returned 1. Every other gate returned 0. In a project
whose whole discipline is that a green result must state its run count, a red
result arrives carrying an authority nobody thinks to question — because the
rules were all written against the opposite failure. `ru_01` guards against a
lucky pass. One run is not a result; report the count; a gate that cannot fail
proves nothing. Every one of those sentences is about a false green.

Nothing in the repository is about a false red.

The output said `ERR_MODULE_NOT_FOUND`. `acorn` was gone, because
`node_modules` had been stripped out of the tree to build the previous zip.
The gate never scanned a file. It never reached the code it exists to judge.
It failed at `import` and exited 1, and 1 is the same 1 a genuine free name
produces.

---

What makes this worth a page is how close it came to being written down.

The loop I was running printed one digit per gate. `10000` — and the reading
is immediate and wrong: free-names found something. The next honest move
after that reading is to go looking in the four files this session touched,
find nothing, look harder, and eventually either discover the truth or invent
an explanation good enough to stop looking. That second path is not
hypothetical in this repository. The `SUB_DIVS` ceiling closed in 1.015 was
exactly that: a number with no provenance that had acquired a paragraph
defending it.

The defence is embarrassingly small. **Read the output, not the exit code.**
Two extra lines of tail and the words `ERR_MODULE_NOT_FOUND` are sitting
there, unambiguous, costing nothing to see. I compressed the gate sweep to
exit codes to save tokens, and the compression threw away the only part of the
result that could distinguish a finding from a broken instrument.

That is the same shape as `ru_01`'s instrument law, wearing different clothes.
The instrument must not change the experiment — and a *summary* of an
instrument's output is an instrument in its own right. Mine had one bit of
resolution where the thing it measured had many.

---

There is a version of this project where the gate suite prints a distinct
code for "could not run" and where the sweep loop refuses to collapse that
into the same character as FAIL. It would be a small script change. It is not
proposed here as work, because nobody has been hurt by this yet and building
machinery for a near-miss is how a codebase fills with guards nobody reads.

It is written down instead, which is the cheaper half of the same protection:
**the next red gate gets read before it gets believed.**
