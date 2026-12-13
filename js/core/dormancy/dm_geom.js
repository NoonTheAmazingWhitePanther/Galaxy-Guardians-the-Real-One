// → dm_geom.md#file
// @role: the fixed tunables, plus centroid and declaredRadius — how a body's position and extent are read before anything is predicted
const SCAN_INTERVAL_MS = 180;    // → dm_geom.md#scan-interval-ms
const MAX_SAMPLES      = 24;     // → dm_geom.md#max-samples
const MIN_HORIZON      = 8;      // → dm_geom.md#min-horizon
const DEF_MARGIN       = 60;     // → dm_geom.md#def-margin
const DEF_SUN_PAD      = 60;
const DEF_HORIZON      = 120;

function centroid(b) {
  if (Number.isFinite(b.cx) && Number.isFinite(b.cy)) return [b.cx, b.cy];
  // → dm_geom.md#centroid
  let sx = 0, sy = 0, sm = 0;
  const ps = b.particles || [];
  for (let k = 0; k < ps.length; k++) {
    const p = ps[k]; if (p.dead) continue;
    sx += p.x * p.mass; sy += p.y * p.mass; sm += p.mass;
  }
  return sm > 0 ? [sx / sm, sy / sm] : [0, 0];
}

// → dm_geom.md#declaredradius
function declaredRadius(b) {
  if (Number.isFinite(b.radius) && b.radius > 0) return b.radius;
  const ps = b.particles || [];
  let r2 = 0;
  for (let k = 0; k < ps.length; k++) {
    const p = ps[k]; if (p.dead) continue;
    const dx = p.x - (b.cx || 0), dy = p.y - (b.cy || 0);
    const d2 = dx * dx + dy * dy;
    if (d2 > r2) r2 = d2;
  }
  return Math.sqrt(r2) || 8;
}

export {
  SCAN_INTERVAL_MS, MAX_SAMPLES, MIN_HORIZON, DEF_MARGIN, DEF_SUN_PAD, DEF_HORIZON,
  centroid, declaredRadius,
};
