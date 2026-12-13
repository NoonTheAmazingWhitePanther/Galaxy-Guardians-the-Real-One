// → co_color-palette.md#file
// @role: the planet palettes — six distinct colours per palette, generated from HSL hue shifts

export const ColorPalette = {
  // → co_color-palette.md#colorpalette
  presets: {
    ember: [
      { h: 0,   s: 100, l: 50 },
      { h: 30,  s: 100, l: 50 },
      { h: 60,  s: 100, l: 50 },
      { h: 15,  s: 100, l: 40 },
      { h: 0,   s: 100, l: 60 },
      { h: 45,  s: 100, l: 45 }
    ],
    ocean: [
      { h: 200, s: 100, l: 50 },
      { h: 220, s: 100, l: 50 },
      { h: 240, s: 100, l: 50 },
      { h: 210, s: 100, l: 40 },
      { h: 220, s: 100, l: 60 },
      { h: 200, s: 100, l: 45 }
    ],
    violet: [
      { h: 270, s: 100, l: 50 },
      { h: 280, s: 100, l: 50 },
      { h: 260, s: 100, l: 50 },
      { h: 270, s: 100, l: 40 },
      { h: 280, s: 100, l: 60 },
      { h: 265, s: 100, l: 45 }
    ],
    emerald: [
      { h: 120, s: 100, l: 50 },
      { h: 140, s: 100, l: 50 },
      { h: 100, s: 100, l: 50 },
      { h: 120, s: 100, l: 40 },
      { h: 140, s: 100, l: 60 },
      { h: 110, s: 100, l: 45 }
    ],
    magenta: [
      { h: 300, s: 100, l: 50 },
      { h: 320, s: 100, l: 50 },
      { h: 330, s: 100, l: 50 },
      { h: 300, s: 100, l: 40 },
      { h: 320, s: 100, l: 60 },
      { h: 310, s: 100, l: 45 }
    ],
    gold: [
      { h: 45,  s: 100, l: 50 },
      { h: 35,  s: 100, l: 50 },
      { h: 55,  s: 100, l: 50 },
      { h: 40,  s: 100, l: 40 },
      { h: 50,  s: 100, l: 60 },
      { h: 45,  s: 100, l: 45 }
    ]
  },

  getPalette: (name = 'ember') => {
    return ColorPalette.presets[name] || ColorPalette.presets.ember;
  },

  hslToHex: (h, s, l) => {
    s /= 100;
    l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  },

  getPaletteHex: (name = 'ember') => {
    const palette = ColorPalette.getPalette(name);
    return palette.map(hsl => ColorPalette.hslToHex(hsl.h, hsl.s, hsl.l));
  },

  generateRandom: () => {
    const baseHue = Math.random() * 360;
    const palette = [];
    for (let i = 0; i < 6; i++) {
      palette.push({
        h: (baseHue + i * 60) % 360,
        s: 80 + Math.random() * 20,
        l: 45 + Math.random() * 20
      });
    }
    return palette;
  },

  listPalettes: () => Object.keys(ColorPalette.presets),

  current: 'ember',

  setCurrent: (name) => {
    if (ColorPalette.presets[name]) {
      ColorPalette.current = name;
      return true;
    }
    return false;
  }
};
