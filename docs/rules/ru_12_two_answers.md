# ru_12 — TWO ANSWERS

**Ruled at SYANIN 1.002, ordinal 41002.**

> Always present the best solution, even if it breaks the rules.
> Always present the solution that satisfies every rule.
> Never present only one.

## The problem this closes

The rules are load-bearing and they are also expensive. Over era 3 and era 4 a
recurring shape appeared: a good idea arrives, a rule blocks it, and the next
several thousand tokens go into relitigating the rule instead of building
either thing. Sometimes the rule wins and the idea was better. Sometimes the
idea wins and the rule quietly erodes. Both outcomes cost a hard refactor, and
the argument that produced them is not recoverable afterwards — only the
verdict survives.

**The tension is real and it is not going away.** Trying to resolve it in
advance, every time, is what wastes the tokens. So it stops being resolved and
starts being *reported*.

## The form

Every proposal that touches a rule is delivered as two named things:

**A · UNCONSTRAINED** — the best solution if no rule existed. Stated plainly, on
its own merits, with no apology and no hedging toward compliance. If it is
faster, simpler or truer, say so.

**B · COMPLIANT** — the best solution that satisfies every rule in `ru_00_index`.

Then, in no more than a few lines: **which rule separates them, what A costs in
risk, what B costs in capability, and which one is recommended.** Noon rules.

If A and B are the same solution, say so in one line and move on. That is the
common case and it should be cheap.

## Why both, and not just the better one

**A rule is a bet about which failures matter.** `ru_11` bets that a silently
orphaned layout is worse than a slow rename. `ru_03` bets that a lost archive is
worse than a cluttered tree. Those bets are usually right, and the only way to
know when one has stopped being right is to see, repeatedly, what it is
currently costing.

Recording A is how the cost of a rule becomes visible without the rule having to
be broken to find out. It is the difference between a rule that is *held* and a
rule that is merely *unexamined*.

## Why this saves tokens rather than doubling them

Both answers are usually short. What was expensive was never the second
solution — it was the argument about whether the first one was allowed. That
argument now has a fixed shape and a fixed length: two options, one difference,
one recommendation, one ruling.

**A relitigated rule costs more than a stated alternative.** This trades an
unbounded discussion for a bounded one.

## What it does not license

- It is not permission to build A. A is *stated*, not shipped, unless Noon rules
  for it.
- It is not permission to skip the rules. B must always exist. If no compliant
  solution exists, that is itself the finding and it must be said in those words.
- It does not apply to faults. A bug has one answer: fix it.
- It does not apply where a rule is a safety property rather than a preference.
  `ru_11` is not a taste question — an orphaned address destroys user data.
  Where A would lose data, A is stated and immediately marked **unshippable.**

## The shadow file

`ru_negative.md` carries the standing version of A for every rule: what each
rule forbids, what it costs, and what the project would look like without it.
It is maintained alongside the rules and is the reason A can usually be written
in two lines instead of rediscovered each time.

## Origin

Noon, SYANIN 1.002: *"we mess with the rules too much... always present the best
solution even if it is wrong by our rules set, and always present the solution
that does answer all of our rules."*
