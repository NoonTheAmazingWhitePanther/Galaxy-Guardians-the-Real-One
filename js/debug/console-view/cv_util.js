// → cv_util.md#file
// @role: the view's shared constants and helpers, lifted verbatim. A part of ConsoleView, assembled by the barrel
import { resolveVariable, Governor, ManualOverrides } from '../../core/co_governor.js';
import { ConsolePages } from '../maps/ma_console-pages.js';
import { KnobInfo } from '../de_knob-info.js';
import { KnobManual } from '../de_knob-manual.js';
import { PAGES } from '../maps/ma_panel-pages.js';
import { Memos } from '../de_memos.js';
import { SliderAtlas } from '../de_slider-atlas.js';

export const CSS = `
#gg-console{ position:fixed; z-index:24; display:none; flex-direction:column;
  left:var(--safe,16px);
  /* Fallback only — _layout() overrides top/height live. This keeps the
     console clear of the top-left debug buttons (safe + two 44px buttons +
     a safe-gap) even in the first frame before JS measures. */
  top:calc(var(--safe,16px)*2 + var(--pad-size,44px)*2);
  width:min(420px, calc(100vw - var(--safe,16px)*2));
  max-height:calc(100vh - var(--safe,16px)*4 - var(--pad-size,44px)*2);
  border-radius:16px; overflow:hidden;
  font-family:var(--ui-font,"Space Mono",ui-monospace,monospace);
  color:rgba(240,245,255,0.94);
  background:linear-gradient(158deg, rgba(30,40,66,0.42), rgba(10,12,24,0.30));
  backdrop-filter:blur(18px) saturate(1.35); -webkit-backdrop-filter:blur(18px) saturate(1.35);
  border:1px solid rgba(255,255,255,0.16);
  box-shadow:0 12px 48px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.22),
             inset 0 0 70px rgba(var(--win-accent-rgb),0.05); }
#gg-console.show{ display:flex; }
#gg-console::before{ content:""; position:absolute; inset:0; pointer-events:none;
  background:linear-gradient(125deg, rgba(255,255,255,0.12), rgba(255,255,255,0) 34%,
            rgba(255,255,255,0) 70%, rgba(255,255,255,0.05)); mix-blend-mode:screen; }

#gg-console .firstline{ position:relative; z-index:2; display:flex; align-items:center; gap:8px;
  padding:9px 12px; border-bottom:1px solid rgba(255,255,255,0.09);
  background:linear-gradient(rgba(var(--win-accent-rgb),0.06), transparent); }
#gg-console .firstline .caret{ color:rgba(var(--win-accent-rgb),0.9); font-weight:700; font-size:13px; }
#gg-console .firstline input{ flex:1; min-width:0; border:0; outline:0; background:transparent;
  color:rgba(240,245,255,0.94); font-family:inherit; font-size:12.5px;
  caret-color:rgba(var(--win-accent-rgb),0.9); user-select:text; -webkit-user-select:text; }
#gg-console .firstline input::placeholder{ color:rgba(160,190,230,0.5); }

#gg-console .list{ position:relative; z-index:1; flex:1; overflow-y:auto; overscroll-behavior:contain;
  touch-action:pan-y; padding:2px 0; scrollbar-width:thin;
  scrollbar-color:rgba(var(--win-accent-rgb),0.35) transparent; }
#gg-console .list::-webkit-scrollbar{ width:5px; }
#gg-console .list::-webkit-scrollbar-thumb{ background:rgba(var(--win-accent-rgb),0.32); border-radius:3px; }
#gg-console .grp{ display:flex; align-items:center; gap:7px; padding:7px 12px 5px;
  font-size:9px; font-weight:700; letter-spacing:.16em; cursor:pointer; user-select:none;
  color:rgba(var(--win-accent-rgb),0.55); }
#gg-console .grp .caret{ font-size:9px; color:rgba(var(--win-accent-rgb),0.5); transition:transform .15s ease; }
#gg-console .grp.open .caret{ transform:rotate(90deg); }
#gg-console .grp .t{ flex:1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#gg-console .grp .badge{ font-size:8.5px; font-weight:700; letter-spacing:.12em;
  color:rgba(var(--win-accent-rgb),0.34); }
#gg-console .grp .badge.man{ color:var(--win-warn-ink); }
#gg-console .grp-body.collapsed{ display:none; }

#gg-console .row{ position:relative; display:flex; align-items:center; gap:6px;
  height:22px; padding:0 12px; font-size:11.5px; line-height:1; }
#gg-console .row .lab{ flex:1; color:rgba(198,214,240,0.55); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#gg-console .row .val{ min-width:52px; text-align:right; font-weight:700; font-variant-numeric:tabular-nums; }
#gg-console .row .val.bulb{ min-width:24px; cursor:pointer; color:rgba(255,255,255,0.35); font-size:15px; line-height:1; }
#gg-console .row .val.bulb.on{ color:rgba(var(--win-accent-rgb),1); text-shadow:0 0 6px rgba(var(--win-accent-rgb),0.75); }
#gg-console .row.auto .val{ color:rgba(var(--win-accent-rgb),0.34); font-weight:400; }
#gg-console .row .btns{ display:flex; }
#gg-console .row .btns b{ width:26px; height:22px; display:flex; align-items:center; justify-content:center;
  font-weight:700; font-size:14px; color:rgba(255,255,255,0.7); cursor:pointer; user-select:none; }
#gg-console .row .btns b.eq{ color:rgba(198,214,240,0.55); font-size:13px; }
#gg-console .row.auto .btns b.eq{ color:rgba(var(--win-accent-rgb),0.9); }
#gg-console .row .btns b:active{ color:#fff; transform:scale(0.85); }
#gg-console .row .bar{ position:absolute; left:12px; bottom:0; height:2px; width:calc(100% - 24px);
  background:rgba(255,255,255,0.09); border-radius:2px; overflow:hidden; }
#gg-console .row .bar i{ position:absolute; left:0; top:0; height:100%; width:0%;
  background:rgba(var(--win-accent-rgb),0.9); border-radius:2px; transition:width .12s ease, background .2s; }
#gg-console .row.warm .bar i{ background:var(--win-warn-ink); box-shadow:0 0 6px rgba(var(--win-warn-rgb),0.7); }
#gg-console .row.warm .val{ color:var(--win-warn-ink); }
#gg-console .row.hot .bar i{ background:#ff7f7f; box-shadow:0 0 8px rgba(255,127,127,0.85);
  animation:gg-redline 1.1s ease-in-out infinite; }
#gg-console .row.hot .val{ color:#ff7f7f; }
@keyframes gg-redline{ 0%,100%{ box-shadow:0 0 6px rgba(255,127,127,0.6);} 50%{ box-shadow:0 0 14px rgba(255,127,127,1);} }

#gg-console .master{ position:relative; z-index:2; margin:8px 12px 12px; height:56px; border-radius:10px;
  border:1px solid rgba(var(--win-accent-rgb),0.9); overflow:hidden; display:flex; align-items:center;
  transition:border-color .2s, box-shadow .2s; background:linear-gradient(transparent, rgba(255,255,255,0.02)); }
#gg-console .master .fill{ position:absolute; left:0; bottom:0; width:100%; height:50%;
  background:rgba(var(--win-accent-rgb),0.16); transition:height .12s ease, background .2s; }
#gg-console .master .mtxt{ position:relative; z-index:1; padding-left:14px; }
#gg-console .master .mlab{ font-size:10px; font-weight:700; letter-spacing:.14em; color:rgba(var(--win-accent-rgb),0.9); }
#gg-console .master .mval{ font-size:22px; font-weight:700; font-variant-numeric:tabular-nums; }
#gg-console .master .mbtns{ position:relative; z-index:1; margin-left:auto; display:flex; padding-right:4px; }
#gg-console .master .mbtns b{ width:32px; height:56px; display:flex; align-items:center; justify-content:center;
  font-size:17px; font-weight:700; color:rgba(255,255,255,0.75); cursor:pointer; }
#gg-console .master .mbtns b:active{ transform:scale(0.85); }
#gg-console .master.warm{ border-color:rgba(255,255,255,0.16); }
#gg-console .master.warm .fill{ background:rgba(var(--win-warn-rgb),0.18); }
#gg-console .master.warm .mval{ color:var(--win-warn-ink); }
#gg-console .master.over{ border-color:#ff7f7f; border-width:2px;
  box-shadow:0 0 22px rgba(255,127,127,0.55), inset 0 0 24px rgba(255,127,127,0.18);
  animation:gg-overdrive 1.4s ease-in-out infinite; }
#gg-console .master.over .fill{ background:rgba(255,127,127,0.22); }
#gg-console .master.over .mval{ color:#ff7f7f; }
#gg-console .cdesc{ padding:5px 12px 3px; font-size:11px; line-height:1.4; color:rgba(198,214,240,0.62);
  font-weight:400; white-space:normal; }
#gg-console .cdesc.solo{ border-bottom:1px solid rgba(255,255,255,0.06); background:rgba(var(--win-accent-rgb),0.03); }
#gg-console .cdesc.none{ color:rgba(255,180,120,0.55); font-style:italic; }
#gg-console .cdesc .kh{ color:rgba(210,224,245,0.82); }
#gg-console .cdesc .kh.kdim{ color:rgba(255,180,120,0.55); font-style:italic; }
#gg-console .cdesc .kp{ color:rgba(var(--win-accent-rgb),0.95); font-weight:600; margin-top:3px; }
#gg-console .cdesc .kt{ margin-top:2px; color:rgba(198,214,240,0.55); }
#gg-console .cdesc .kt b{ display:inline-block; min-width:40px; font-size:9px; letter-spacing:0.6px;
  color:rgba(var(--win-accent-rgb),0.72); font-weight:700; vertical-align:1px; }
@keyframes gg-overdrive{ 0%,100%{ box-shadow:0 0 16px rgba(255,127,127,0.4), inset 0 0 20px rgba(255,127,127,0.12);}
  50%{ box-shadow:0 0 30px rgba(255,127,127,0.8), inset 0 0 30px rgba(255,127,127,0.25);} }
/* THE PAGE TABS. Built in cv_shell.js as cssText and repainted in cv_sync.js
   by writing two style properties per tab per page change. Both values are the
   values that were there; .on is the state and the sheet owns it now, so sync
   toggles a class instead of assigning colour. */
#gg-console .tabbar{ display:flex; gap:4px; overflow-x:auto; padding:5px 6px;
  border-bottom:1px solid rgba(120,180,255,0.12); -webkit-overflow-scrolling:touch; }
#gg-console .ctab{ flex:0 0 auto; cursor:pointer; padding:3px 11px; border-radius:6px;
  font:600 10px var(--win-chrome-font); white-space:nowrap;
  color:rgba(180,205,235,0.75); background:rgba(120,180,255,0.06); }
#gg-console .ctab.on{ color:rgba(10,16,28,0.95); background:rgba(150,210,255,0.9); }
`;
