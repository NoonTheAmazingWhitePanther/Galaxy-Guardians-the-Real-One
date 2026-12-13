# ru_06 · Profiles and the MAN lock

## Three profiles, per person

| | what it is | rule |
|---|---|---|
| **PRIME** | the real station. The settings actually used. | Never experimented on. |
| **COMPARE** | ours against profiles from other users or the web. | Read-only against PRIME. |
| **LAB** | experiments, in a separate tab. | Cannot write to PRIME. Ever. |

The point is to reach higher ground without risking the ground you have. LAB
finds something, COMPARE shows whether it is actually better, and only then
does it get promoted into PRIME — by hand.

**Zero tokens.** All three run in the app. Comparing settings is a device job,
not a model job.

## The MAN lock

**Nothing changes the manuals by itself.**

The Origin Law already separates the two doors: `set()` is a human finger,
`setMachine()` is everything else — tuners, benchmarks, fallback profiles, any
automation.

**`setMachine()` is locked by default.** It only opens while **MAN** is ticked
in the AI console.

- MAN off: machine writes are refused and counted. Nothing silently fails —
  the refusal is reported.
- MAN on: machine writes proceed, and **every one is logged** with key, old
  value, new value and who asked.
- **Your own hand is never gated.** Typing `knob x 1` always works.

The lock state is LOCAL — it does not travel in a vault. A new machine starts
locked, which is the correct default for a machine you have not measured yet.

## Why a lock and not a ban

Automatic tuning is the goal: a governor that finds a better setting and holds
it is how battery gets saved without anyone watching. But a tuner that writes
while nobody is looking produces settings no one chose, and then a benchmark
measures those instead of the code. **Consent, then automation.**
