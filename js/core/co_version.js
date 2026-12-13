// → co_version.md#file
// @role: THE VERSION — a version counts, a session id does not. Bumped only by scripts/bump-version.mjs; a history entry without one cannot be compared to anything

export const VERSION_NAME   = 'SYANIN';

// → co_version.md#title
// THE LONG FORM. It is NOT the version string and must never be: the version
// goes into filenames, zip stamps and an ordinal path, and those want short,
// ASCII and unambiguous. Era 3 shipped two emoji inside VERSION_NAME and every
// artifact filename since has carried them. SYANIN is six letters.
export const VERSION_TITLE  = 'Simple Y Alto \u2014 Native Infinitia_N';
export const VERSION_MOTTO  = 'Free Dragon Pi Rate Engine. InAims Always.';

// → co_version.md#stage
// ALPHA, AND SAID OUT LOUD IN THE PRODUCT. The first release to leave this
// machine. Nothing in it has run on the POCO — ten subsystems have shipped
// since anything ran on a screen — so a stage field that anyone can read is
// the minimum honesty a public artifact owes.
export const VERSION_STAGE  = 'alpha';
export const VERSION_PUBLIC = true;
export const VERSION_ERA    = 4;
export const VERSION_MAJOR  = 1;
export const VERSION_SERIAL = 13;
export const VERSION_PAD    = 3;

// → co_version.md#version-lineage
export const VERSION_LINEAGE = [
  { era: 1, name: 'PirateHorse',      first: '1.000', last: '1.023', ended: '2026-08-06' },
  { era: 2, name: 'SuperHorsePirate', first: '1.000', last: '1.023', ended: '2026-08-18' },
  { era: 3, name: 'FLYING GREEN🍀🥷', first: '1.000', last: '1.002', ended: '2026-08-20' },
  { era: 4, name: 'SYANIN', first: '1.000', last: null, ended: null },
];

// → co_version.md#version
export const VERSION =
  `${VERSION_NAME} ${VERSION_MAJOR}.${String(VERSION_SERIAL).padStart(VERSION_PAD, '0')}`;

// → co_version.md#version-full
// What a human is shown. VERSION stays machine-shaped.
export const VERSION_FULL = `${VERSION} ${VERSION_STAGE} \u2014 ${VERSION_TITLE}`;

// → co_version.md#version-ordinal
export const VERSION_ORDINAL =
  VERSION_ERA * 10 ** (VERSION_PAD + 1) + VERSION_MAJOR * 10 ** VERSION_PAD + VERSION_SERIAL;

// → co_version.md#normalizeordinal
export function normalizeOrdinal(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return NaN;
  return v < 10 ** (VERSION_PAD + 1) ? v + 10 ** (VERSION_PAD + 1) : v;
}

// → co_version.md#version-date
export const VERSION_DATE = '2026-09-15';

export const VersionInfo = {
  name: VERSION_NAME,
  title: VERSION_TITLE,
  motto: VERSION_MOTTO,
  stage: VERSION_STAGE,
  isPublic: VERSION_PUBLIC,
  full: VERSION_FULL,
  era: VERSION_ERA,
  lineage: VERSION_LINEAGE,
  major: VERSION_MAJOR,
  serial: VERSION_SERIAL,
  string: VERSION,
  ordinal: VERSION_ORDINAL,
  date: VERSION_DATE,
  normalizeOrdinal,
  toString() { return VERSION; },
};

if (typeof window !== 'undefined') {
  window._GG_VERSION = VersionInfo;   // the old name, kept — ru_11: it is an address
  window._SYANIN = VersionInfo;
}

// → co_version.md#veilbuild
// THE BUILD CORNER, written by the one module that knows the build. It used to
// be the Paster's job and the Paster never ran during boot, so the corner read
// "—" in every artifact that shipped it. Version is not arrival: the Paster
// owns how much has come in, this owns what came in. Two facts, two writers.
//
// GUARDED AND SILENT. If the node is absent — no veil, a test harness, Node —
// nothing here throws and nothing here logs. The static "—" in index.html is
// the honest floor and it stays if this never runs.
if (typeof document !== 'undefined') {
  const _b = document.getElementById('gg-veil-build');
  if (_b) _b.textContent = `${VERSION} ${VERSION_STAGE} · ${VERSION_DATE}`;
}

export default VersionInfo;
