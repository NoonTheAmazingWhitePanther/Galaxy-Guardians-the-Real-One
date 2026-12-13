// → mb_model.md#file
// @role: _model — the menu tree itself. What the menubar offers, with no opinion about how it is drawn
export const MODEL = {
  // → mb_model.md#model
  _model() {
    const A = this._api || {};
    return [
      {
        name: 'File',
        groups: [
          { label: 'NEW',  items: [ { label: 'New Page' }, { label: 'New Template' } ] },
          { label: 'SAVE', items: [
              // → mb_model.md#model
              { label: 'Save (approve layout)', fn: () => A.save?.() },
              { label: 'Revert to Approved', fn: () => A.revert?.() },
              { label: 'Save As' }, { label: 'Save Template' }, { label: 'Save Template As' } ] },
          { label: 'LOAD', items: [
              { label: 'Load Page' }, { label: 'Load & Clone Page' },
              { label: 'Load Template' }, { label: 'Load & Clone Template' } ] },
          { label: 'CLEAN', items: [
              { label: 'Clean Page', fn: () => A.cleanPage?.() },
              { label: 'Clean All',  fn: () => A.cleanAll?.() } ] },
          { label: 'DEFAULTS', items: [
              { label: 'This Page', fn: () => A.defaultsPage?.() },
              { label: 'All Pages', fn: () => A.defaultsAll?.() } ] },
        ],
      },
      {
        name: 'Edit',
        groups: [
          { label: 'PAGE',     items: [ { label: 'Copy Page' }, { label: 'Cut Page' }, { label: 'Paste Page' } ] },
          { label: 'ELEMENTS', items: [ { label: 'Copy Elements' }, { label: 'Cut Elements' }, { label: 'Paste Elements' } ] },
        ],
      },
      {
        name: 'View',
        groups: [
          { label: 'ZOOM', items: [ { label: 'Zoom Out' }, { label: 'Fit' }, { label: 'Zoom In' } ] },
          { label: 'VIRTUAL SCREEN', items: [
              { label: 'PC' }, { label: 'Mac' }, { label: 'Tablet' }, { label: 'SmartPhone' },
              { label: 'Handheld' }, { label: 'Console' }, { label: 'Watch' },
              { label: 'Glasses' }, { label: 'Costume' } ] },
          { label: 'MIMIC SCREEN', items: [
              { label: 'Resolution' }, { label: 'Check List' }, { label: 'Todo' },
              { label: 'Cookies' }, { label: 'Needed RAM' } ] },
          { label: null, items: [
              { label: 'Day / Night', fn: () => A.dayNight?.() } ] },
        ],
      },
      {
        name: 'Preferences',
        groups: [
          { label: null, items: [
              { label: 'Editor Preferences' }, { label: 'Grid & Snapping' },
              { label: 'Gestures' }, { label: 'Theme' } ] },
        ],
      },
      {
        name: 'School \ud83e\udd77\ud83e\udd47\ud83c\udfaf',
        groups: [
          { label: null, items: [
              { label: 'Rendering' }, { label: 'Looping' },
              { label: 'Three Pointers' }, { label: 'Build A Game Class' } ] },
          { label: 'HELLO WORLD', items: [
              { label: 'Start Here' }, { label: 'Multi Language Support' },
              { label: 'AI Helper' } ] },
          { label: 'INIT \u00b7 CANVAS', items: [
              { label: 'New' }, { label: 'Format' },
              { label: 'Image to Canvas' } ] },
          { label: 'UPDATE \u00b7 CANVAS', items: [
              { label: 'Clean' }, { label: 'Drawing' },
              { label: 'Finalizing' }, { label: 'Swapping' },
              { label: 'Sync / rAF' } ] },
          { label: 'RENDERING', items: [
              { label: 'Depth Buffer' }, { label: 'Height Maps' },
              { label: 'Off Screen Canvases' }, { label: 'Sampling' },
              { label: 'Delta Timing' } ] },
          { label: 'TWEENING', items: [
              { label: 'Interpolations' }, { label: 'Atmospheric Frames' } ] },
          { label: 'LIGHT', items: [
              { label: 'Pixel Perfect' }, { label: 'Main Source (Sun)' },
              { label: 'Point' }, { label: 'Vector (Multiple Points)' },
              { label: 'Scripted (Like Candles)' } ] },
          { label: 'LIGHT COMPRESSION', items: [
              { label: 'Faster Sampling' }, { label: 'Noise & Fog' },
              { label: 'Ambient and Corners' }, { label: 'Static Maps (Baking)' },
              { label: 'Trails and Cycling' },
              { label: '2D \u2192 2.5D \u2192 3D (Sheet Lightning)' } ] },
        ],
      },
      {
        name: 'Hotkeys',
        custom: 'hotkeys',
        groups: [],
      },
      {
        name: 'Export',
        groups: [
          { label: 'INDIVIDUAL', items: [
              { label: 'Page Complete (+ CSS)' }, { label: 'Editors Only' },
              { label: 'ScreenShots' }, { label: 'Animation 60 FPS' } ] },
          { label: 'TEMPLATE', items: [
              { label: 'Template Pages Complete' }, { label: 'Editors Only' },
              { label: 'ScreenShots' }, { label: 'Animation 60 FPS' } ] },
          { label: 'AVAILABLE NOW', items: [
              { label: 'Export Layouts (JSON)', fn: () => A.exportLayouts?.() } ] },
        ],
      },
      {
        name: 'Import',
        groups: [
          { label: null, items: [
              { label: 'Individual' }, { label: 'Template' }, { label: 'RSS Feed' } ] },
          { label: 'MIMIC DESTINATION', items: [
              { label: 'Web Page' }, { label: 'Video' }, { label: 'Image' },
              { label: '3D Content' }, { label: 'Animation' } ] },
          { label: 'AVAILABLE NOW', items: [
              { label: 'Import Layouts (JSON)', fn: () => A.importLayouts?.() } ] },
        ],
      },
    ];
  },
};
