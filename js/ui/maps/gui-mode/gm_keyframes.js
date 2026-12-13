// → gm_keyframes.md#file
// @role: KEYFRAMES_CSS — injected once at init, referenced by name from a mode's dress code
const KEYFRAMES_CSS = `
@keyframes gg-pulse    { 0%,100% { transform: scale(1); }   50% { transform: scale(1.08); } }
@keyframes gg-breathe  { 0%,100% { opacity: 1; }            50% { opacity: 0.45; } }
@keyframes gg-blink    { 0%      { opacity: 1; }            50% { opacity: 0.25; } }
@keyframes gg-glow     { 0%,100% { filter: drop-shadow(0 0 2px currentColor); } 50% { filter: drop-shadow(0 0 9px currentColor); } }
@keyframes gg-glow-red { 0%,100% { box-shadow: 0 0 4px rgba(255,80,80,.5); }    50% { box-shadow: 0 0 14px rgba(255,80,80,.95); } }
`;

export { KEYFRAMES_CSS };
