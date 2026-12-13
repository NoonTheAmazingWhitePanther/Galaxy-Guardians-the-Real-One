# th_the-search-that-stopped-when-it-found-something

**SYANIN 1.009 · ordinal 41009 · 2026-08-25**

---

## The shape of it

I went looking for a bug. I found four instances. I fixed all four, wrote a gate
that proves the fix, ran it three times clean, mutated it to confirm it fails
when it should, and moved on.

Three of them were still out there.

Nothing about that was careless in the moment. Each of the four was found by
reading real code, each fix was verified against a real knob with a real gain
applied, and the gate was written to the same standard as every other gate in
this project. The work was good. The *search* was not, and the difference is
worth naming because it does not announce itself.

---

## Why the incompleteness was invisible

A search that finds nothing tells you something: either it is broken or the thing
is not there. Both are actionable. You check the search.

**A search that finds four things tells you nothing about whether there were
five.** It returns a non-empty result, the result is correct, every item in it is
real — and it looks exactly like a complete search would look. Success is the
disguise. There is no moment where a partial sweep reports its own partiality.

I found the fifth site by accident, two batches later, while grounding a wiki
entry for an unrelated verb. Not by auditing my own work. Not because a gate
caught it. Because different work happened to walk past the same code.

That is the part that should be uncomfortable. If `rest` had not needed a Legend
entry, or if I had written that entry from its existing doc instead of from
source, the fifth site would still be there — and so would the two the fifth one
led me to.

---

## What the second sweep did differently

The first search asked: *where do I remember seeing this pattern?*

The second asked two questions that do not depend on memory at all:

1. Every variable named `was*`, `prev*`, `orig*`, `old*` or `keep*` assigned from
   the suspect call, across the whole tree.
2. Every instance of the suspect call followed within twelve lines by a write —
   regardless of what anything was named.

The second question is the one that mattered. It found sites whose variables were
named nothing like the ones I had already seen, in files I had no reason to
suspect. **A search keyed to what you already found can only confirm what you
already found.**

It also produced false positives — three calls that matched the shape and were
legitimate: a verification read, a display value, a live quality score. Checking
and clearing those was not wasted work. A sweep that finds only true positives on
the first pass is usually a sweep that was too narrow.

---

## The rule this leaves

**A search that stops when it finds something has not finished.** The finding is
not the terminating condition; exhausting the search space is.

Concretely, for this project:

- When a fault is found in one place, the question is never "is it fixed here" —
  it is **"what is the shape of this fault, and where else could that shape
  live?"** Then search for the *shape*, mechanically, not for the memory.
- **Search by structure, not by name.** Names are how the first instance was
  found; they are not how the others are hiding.
- **Expect false positives, and treat their absence as suspicious.** A pattern
  search that returns only real hits was probably too specific to have found
  everything.
- **Write the gate to name each site individually.** `check-gain.mjs` proves the
  pattern behaviourally *and* greps all seven fixed files by name. The
  behavioural claim proves the rule; the by-name claims prove the *coverage*.
  Only the second kind would have caught this session's own mistake.

---

## The uncomfortable corollary

Every "I fixed it" in this project's history is a claim about a search, not just
a claim about a fix. The fixes are gated. **The searches mostly are not.**

`check-gain.mjs` now names seven files. If an eighth site is written tomorrow,
that gate will not notice — it proves the seven known sites stayed fixed, not
that no eighth exists. Making the *search* itself a gate — a check that fails
when any `.get()` sits within N lines of a write, anywhere, forever — is a
different and harder instrument, and this session did not build it.

That is the honest end of this piece. The rule above is correct and I followed it
once, late, by accident. Whether it becomes a habit or stays an anecdote is a
matter of whether the next fault gets searched for by shape on the *first* pass.
