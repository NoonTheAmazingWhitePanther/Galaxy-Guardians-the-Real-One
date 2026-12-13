// → go_tween-governor.md#file
// @role: pause heavy calculation during tweens — physics, collisions, dot-atlas checks — for a duration derived from tween.duration / physSpeed, so the speed multiplier is accounted for

export const TweenGovernor = {
  pausedBodies: new Map(),   // → go_tween-governor.md#tweengovernor

  registerTween: (body, physSpeed = 1) => {
    if (!body.tween || !body.tween.duration) return;

    const tweenDurationMs = body.tween.duration;
    const effectiveSpeed = Math.max(0.1, Math.min(12, physSpeed || 1));

    // → go_tween-governor.md#registertween
    const pauseDurationMs = tweenDurationMs / effectiveSpeed;
    const pauseUntil = performance.now() + pauseDurationMs;

    TweenGovernor.pausedBodies.set(body.id, {
      pauseUntil,
      tweenDuration: tweenDurationMs,
      physSpeed: effectiveSpeed,
      startTime: performance.now()
    });
  },

  shouldPause: (bodyId) => {
    const pause = TweenGovernor.pausedBodies.get(bodyId);
    if (!pause) return false;

    const now = performance.now();
    if (now >= pause.pauseUntil) {
      TweenGovernor.pausedBodies.delete(bodyId);
      return false;
    }
    return true;
  },

  getPausedBodies: () => {
    const now = performance.now();
    const paused = [];
    for (const [id, data] of TweenGovernor.pausedBodies) {
      if (now < data.pauseUntil) {
        const remaining = Math.round(data.pauseUntil - now);
        paused.push({ id: id.slice(0, 8), remaining, physSpeed: data.physSpeed });
      } else {
        TweenGovernor.pausedBodies.delete(id);
      }
    }
    return paused;
  },

  clearAll: () => {
    TweenGovernor.pausedBodies.clear();
  },

  debugInfo: {
    get pausedCount() {
      return TweenGovernor.pausedBodies.size;
    },
    get paused() {
      return TweenGovernor.getPausedBodies();
    }
  }
};
