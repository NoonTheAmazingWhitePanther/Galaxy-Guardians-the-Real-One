// → fc_splice.md#file
// @role: inserting and removing a body mid-future — the one path that may legally mutate what has already been computed ahead

export const splice = {
  spliceBodyIntoFuture(makeGhostAt) {
    let n = 0;
    for (let tick = this._playheadTick + 1; tick <= this._frontierTick; tick++) {
      const cached = this._buffer.get(tick);
      if (!cached) continue;
      const ghost = makeGhostAt(tick);
      if (!ghost) continue;
      cached.bodies.push(ghost);
      n++;
    }
    // → fc_splice.md#splicebodyintofuture
    if (this._ws && n > 0) {
      const g = makeGhostAt(this._frontierTick);
      if (g) {
        this._ws.bodies.push({
          ...g,
          particles: g.particles.map(p => ({ ...p })),
          springs: g.springs.map(s => ({ ...s })),
        });
      }
    }
    return n;
  },

  // → fc_splice.md#splice

  unspliceBody(ghostId) {
    if (ghostId == null) return 0;
    let n = 0;
    for (const cached of this._buffer.values()) {
      const bodies = cached.bodies;
      const idx = bodies.findIndex(b => b.id === ghostId);
      if (idx >= 0) { bodies.splice(idx, 1); n++; }
    }
    if (this._ws) {
      const idx = this._ws.bodies.findIndex(b => b.id === ghostId);
      if (idx >= 0) { this._ws.bodies.splice(idx, 1); n++; }
    }
    return n;
  },
};
