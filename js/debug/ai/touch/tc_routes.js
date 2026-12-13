// → tc_routes.md#file
// @role: THE ROUTE RECORDER — captures real pointer points during an opt-in window and divides the screen into regions from what was actually touched, not a guessed grid

/* → tc_routes.md#why
 * A GRID IS A GUESS. THIS FILE REFUSES TO GUESS.
 *
 * The obvious build divides the screen into a fixed N×N grid and calls each
 * cell a region. That tests the grid, not the device — a region nobody ever
 * reaches for gets exercised anyway, and a corner where the case bezel eats
 * every touch never gets flagged, because the grid didn't know to look there.
 *
 * So this records REAL routes first and divides SECOND, from the points
 * themselves. ru_12's B — density-based, not quadrant. A region is wherever a
 * person actually touched, sized to the real cluster. The region count is
 * therefore not fixed and cannot be: a session with three tap clusters
 * produces three regions, a session with one produces one. Anything that reads
 * regions must ask how many there are rather than assume a shape.
 *
 * ═══ RECORDING IS OPT-IN AND TEMPORARY (ru_01) ════════════════════════════
 *
 * bindPointer is the one door every real touch comes through, and it runs on
 * every frame of every session whether or not anyone is testing anything. This
 * file does NOT hook that door permanently — it attaches its own temporary
 * listeners only while a capture is open, and removes them the moment it
 * closes. The instrument must not change the experiment: a permanent recorder
 * sitting on the hot input path is exactly the kind of always-on tax ru_01
 * exists to forbid, paid by every person who never once runs this probe.
 */

const MIN_CLUSTER = 3;         // → tc_routes.md#min-cluster
const MERGE_PX    = 64;        // → tc_routes.md#merge-px

let _capturing = false;
let _points = [];
let _unbind = null;

export const TouchRoutes = {
  get capturing() { return _capturing; },
  get count() { return _points.length; },

  /* → tc_routes.md#start
   * A SEPARATE LISTENER, NOT A SUBSCRIPTION TO bindPointer'S EVENTS. Piggy-
   * backing on `_aim`'s internal state would couple a diagnostic to the live
   * gesture recognizer's private fields, and a recorder that can perturb the
   * thing it is recording is not a recorder (ru_06). Raw DOM listeners on the
   * same element, independent of `_aim` entirely. */
  start(el) {
    if (_capturing) this.stop();
    _points = [];
    _capturing = true;

    const onDown = (e) => _points.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    el.addEventListener('pointerdown', onDown, { passive: true });
    _unbind = () => el.removeEventListener('pointerdown', onDown);
    return this;
  },

  stop() {
    if (_unbind) _unbind();
    _unbind = null;
    _capturing = false;
    return _points.length;
  },

  points() { return _points.slice(); },

  /* → tc_routes.md#regions
   * SINGLE-LINK CLUSTERING BY DISTANCE, NOT K-MEANS. K-means needs a k chosen
   * in advance, and choosing k is the grid guess wearing a different hat. A
   * point joins the nearest existing cluster if it is within MERGE_PX of any
   * member; otherwise it starts a new one. Cheap, deterministic, and the
   * cluster count is an OUTPUT, never an input.
   *
   * A cluster under MIN_CLUSTER points is dropped, not reported as a region —
   * one stray tap is not a place a person touches, and reporting it as a
   * tested region would claim confidence the data does not support. Those
   * points are not lost; `dropped` says how many and where the gate can find
   * them, because silently discarding data is its own kind of lie. */
  regions() {
    const clusters = [];
    // → tc_routes.md#doublepush
    // A COMMA-EXPRESSION TERNARY THAT PUSHED THE FIRST POINT OF EVERY NEW
    // CLUSTER TWICE. `(joined || (clusters.push([p]), clusters[...]))push(p)`
    // seeds a fresh cluster with [p] and then pushes p again onto the result —
    // every cluster's opening point was counted double. A 2-point cluster read
    // as 3 and cleared MIN_CLUSTER by accident; a 3-point cluster read as 4 and
    // masked the same bug by having enough real points to hide behind. Found
    // by check-touch-probe.mjs, not by inspection — the centroid claim moved
    // by exactly one duplicated point and the drop-count claim went to zero
    // when it should have been two.
    for (const p of _points) {
      let joined = null;
      for (const c of clusters) {
        if (c.some((m) => Math.hypot(m.x - p.x, m.y - p.y) <= MERGE_PX)) { joined = c; break; }
      }
      if (joined) joined.push(p);
      else clusters.push([p]);
    }

    const kept = clusters.filter((c) => c.length >= MIN_CLUSTER);
    const dropped = clusters.filter((c) => c.length < MIN_CLUSTER)
      .reduce((a, c) => a + c.length, 0);

    const regions = kept.map((c, i) => {
      const xs = c.map((p) => p.x), ys = c.map((p) => p.y);
      return {
        id: `r${i}`,
        n: c.length,
        minX: Math.min(...xs), maxX: Math.max(...xs),
        minY: Math.min(...ys), maxY: Math.max(...ys),
        cx: xs.reduce((a, b) => a + b, 0) / xs.length,
        cy: ys.reduce((a, b) => a + b, 0) / ys.length,
      };
    });

    return { regions, dropped, total: _points.length };
  },
};

export default TouchRoutes;
