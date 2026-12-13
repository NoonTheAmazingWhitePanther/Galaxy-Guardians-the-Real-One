# NOTICE — SYANIN

**SYANIN 1.000 alpha** · ordinal 41000
*Simple Y Alto — Native Infinitia_N*
*Free Dragon Pi Rate Engine. InAims Always.*

## The code — MIT

From **era 4 (SYANIN 1.000, ordinal 41000) onward**, this software is released
under the MIT Licence. See `LICENSE`.

### Why MIT, and it is not "GPL-3 was a mistake"

The stated goal is that a SYANIN export be **real** — that a baked scene leave
this engine and be consumed by Godot, Unreal, Unity, or a tool nobody has
written yet. GPL-3 is a copyleft licence. A downstream project linking GPL-3
code inherits obligations that most engine pipelines cannot accept, so GPL-3
would have made the export goal unreachable no matter how good the format was.

MIT makes the export usable. That is a stronger reason than regret.

### What relicensing can and cannot do

Noon is the sole author, so the work is his to relicense. **Two limits, stated
plainly because neither is optional:**

1. **Releases already published under GPL-3 remain GPL-3 forever.** A licence
   already granted cannot be withdrawn. Anyone who obtained eras 1–3 keeps
   those terms for those versions. The MIT grant applies to era 4 and after.
2. **This only holds while the work is wholly Noon's.** The engine has zero
   runtime dependencies, which is what makes the relicence clean. The moment a
   third-party module is vendored in, its licence governs its own files and
   this notice stops being the whole answer.

The GPL-3 text is preserved at `archive/licenses/LICENSE_GPL-3.0_eras-1-to-3.txt`
under `ru_03`. It is not deleted and it is not superseded for the versions it
covered.

## The name — trademark, not copyright

**Copyright does not protect names.** Names, titles and short phrases fall
outside copyright almost everywhere; the instrument that protects a product name
is **trademark**. Filing a copyright registration for "SYANIN" would protect
nothing.

This is a factual distinction, not legal advice. What is actually available:

- **Unregistered (common-law) rights** accrue from use in commerce in many
  jurisdictions, and are strengthened by consistent, dated, public use — which
  is exactly what a public alpha with a stamped ordinal produces.
- **Registered marks** are filed per jurisdiction, in a class (software is
  typically Nice class 9 and/or 42). That is the step that requires a
  professional, and nothing in this repository can perform it.

**A clearance search comes before a filing, not after.** "SYANIN" being
available as a repository name says nothing about whether it is available as a
mark in a given class and territory.

### The asymmetry worth understanding

The code is MIT: anyone may fork, sell, or embed it. **The name is not part of
that grant.** MIT conveys no trademark rights — a fork may use the code and may
not call itself SYANIN. That asymmetry is deliberate and is the normal shape for
an open engine: permissive code, held name.

## Attribution

MIT requires the copyright notice be carried in copies and substantial portions.
Nothing more. No badge, no link, no mention in a game's credits.

## Status of this release

**SYANIN 1.000 is an ALPHA and nothing in it has run on the target device.**
Ten subsystems have shipped since anything ran on a screen. The gates prove the
code is internally consistent; they prove nothing about behaviour on glass. See
`docs/todo/to_todo.md` for the device debt, stated in full.
