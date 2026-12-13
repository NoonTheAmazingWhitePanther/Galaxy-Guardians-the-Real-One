// → km_surface.md#file
// @role: the long-form manuals for what you touch and see — AIMS, the overlays, and the Nova flagship bulbs
export const SURFACE = {
  // → km_surface.md#surface
  'Aims.aim.offsetX': {
    what:  'Horizontal shift of the AIMS virtual pointer from the real touch point.',
    power: 'Nudges the fallback aim sideways \u2014 for reaching what a fingertip covers.',
    low:   'Negative: the virtual point sits left of your finger.',
    high:  'Positive: it sits right \u2014 aim past the thumb that\u2019s hiding the target.',
  },
  'Aims.aim.offsetY': {
    what:  'Vertical shift of the AIMS virtual pointer from the real touch point.',
    power: 'Nudges the fallback aim up or down \u2014 above the finger is the classic sniper offset.',
    low:   'Negative: virtual point above the finger.',
    high:  'Positive: below it.',
  },
  'Aims.aim.radius': {
    what:  'The cast radius AIMS searches when real touch misses.',
    power: 'How forgiving the alternate aim is \u2014 the net it throws when your tap lands near, not on.',
    low:   'Small: pinpoint \u2014 AIMS only rescues near-misses.',
    high:  'Large: generous \u2014 catches sloppy taps, at the risk of grabbing the wrong thing.',
  },

  'BurnMap.debugVisible': {
    what:  'Draw the burn/heat spatial grid as an on-screen overlay.',
    power: 'Makes the invisible heat field visible \u2014 see where the sim thinks it\u2019s hot.',
    low:   'Off: the heat map works silently under the hood.',
    high:  'On: the grid paints over the world \u2014 diagnostics you can actually look at.',
  },
  'BurnMap.debugOpacity': {
    what:  'How opaque the heat overlay draws when visible.',
    power: 'The dimmer for the heat X-ray \u2014 ghost-faint to solid.',
    low:   'Faint: a whisper over the world \u2014 read both at once.',
    high:  'Solid: the heat map dominates \u2014 read it alone.',
  },
  'PaintingState.enabled': {
    what:  'Whether planet-painting mode is armed.',
    power: 'Flips the canvas between \u201cplay the sim\u201d and \u201cpaint new matter into it.\u201d',
    low:   'Off: taps drive the simulation.',
    high:  'On: taps lay down planets \u2014 you\u2019re the brush now.',
  },
  'ColorPalette.current': {
    what:  'Which color palette the world currently wears.',
    power: 'Re-skins every body and trail live \u2014 the whole mood, one dial.',
  },

  novaOn: {
    what:  'The nova master \u2014 spawn() refuses at 0 (nothing burns, nothing pushes).',
    power: 'The hard kill switch \u2014 off, and explosions simply don\u2019t happen: no burn, no shove, no debris.',
    low:   'Off: novas are dead entirely. The world goes quiet.',
    high:  'On: explosions live \u2014 forces, heat, and real wreckage all fire.',
  },
  novaShow: {
    what:  'Visual gate only \u2014 forces, heat, and debris apply regardless.',
    power: 'The garnish switch \u2014 drops the whole visual at zero cost while physics keeps burning true.',
    low:   'Off: no drawImage, no atlas cost \u2014 but the blast still shoves and heats. Always-60 mode.',
    high:  'On: the baked explosion animation plays over the honest physics.',
  },

};
