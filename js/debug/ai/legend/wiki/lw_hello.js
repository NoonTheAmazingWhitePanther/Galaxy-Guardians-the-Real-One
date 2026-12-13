// → wiki/lw_hello.md#file
// @role: HARDCORE UNIVERSITY — hello. Lazy-loaded content, never on the boot path

/* → wiki/lw_hello.md#why
 * COPIED IN, NOT REFERENCED OUT (lg_page.md#ondemand). Read directly from
 * ai_hello.js — no doc exists for this verb. The archive-write-read-back
 * check and the ScreenGov freeze were verified live before writing.
 */
export const HELLO_DIVE =
`HARDCORE — why this verb exists the way it does

This is the one command that answers "what is this device actually
worth" — and answering that honestly means resetting to code defaults
first, because a device measured under months of accumulated hand
tuning is measuring the tuning, not the device.

Nothing is deleted, only archived, and the archive is proven before the
reset happens, not assumed. Months of hand tuning live in one storage
key; writing a backup and trusting it landed would make a failed backup
indistinguishable from a successful one until the moment it's needed.
So the archive is written, then READ BACK, and compared byte for byte
— if the copy doesn't come back identical, the reset simply doesn't
happen and nothing is touched. A named race is guarded the same careful
way: the reset clears memory immediately, but the preferences autosave
runs on its own timer, so a reset that didn't also stop that timer
could have its clean state silently overwritten by a stale write a
fraction of a second later. Leaving the persisted copy stale after a
memory-only reset would be a reset that half-took while still printing
a confident number.

The reset itself gets VERIFIED, not trusted. After every override is
released, the code checks again for any survivor still marked manual
and reports it by name rather than assuming the release call did what
it claimed.

The ceiling gets frozen for the same reason \`prime\` freezes it: the
sweep is judged against that ceiling, and a ceiling allowed to keep
moving mid-sweep would make the result a measurement of the detector
rather than the device.`;
