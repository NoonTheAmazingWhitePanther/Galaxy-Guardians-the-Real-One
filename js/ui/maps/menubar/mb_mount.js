// → mb_mount.md#file
// @role: mount, the injected CSS, open/close/toggle, and the tab strip repaint

import { TAB_H } from './mb_metrics.js';
export const MOUNT = {
  // → mb_mount.md#mount
  mount(root, api) {
    if (this._root || typeof document === 'undefined') return;
    this._root = root;
    this._api = api || {};
    this._injectCss();

    // ONE WRITER FOR THE BAND. mb_metrics.js owns TAB_H and the reason it is
    // 48; the sheet reads it as a property rather than keeping a second copy.
    root.style.setProperty('--mb-tab-h', TAB_H + 'px');

    const strip = document.createElement('div');
    strip.className = 'gg-mb-strip';
    this._strip = strip;

    this._model().forEach((tab, i) => {
      const t = document.createElement('div');
      t.textContent = tab.name;
      t.className = 'gg-mb-tab';
      t.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); });
      t.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        this._toggle(i);
      });
      strip.appendChild(t);
    });
    root.appendChild(strip);

    // → mb_mount.md#mount
    const panel = document.createElement('div');
    panel.className = 'gg-mb-panel gg-tween';
    panel.addEventListener('pointerdown', (e) => e.stopPropagation());
    panel.addEventListener('pointerup', (e) => e.stopPropagation());
    this._panel = panel;
    root.appendChild(panel);
  },

  _injectCss() {
    if (document.getElementById('gg-mb-css')) return;
    const s = document.createElement('style');
    s.id = 'gg-mb-css';
    s.textContent = `
/* THE BAR AND ITS ORDINARY PAGE. Everything below used to be cssText built in
   two JS files. It is the same picture; it is now in one place and it reads
   the Dark Window tokens where a token exists.

   TAB_H IS STILL JAVASCRIPT'S. mb_metrics.js owns 48 and the story of why it
   is 48 — a hit-target band, not an ink band — so the sheet does not restate
   it. MOUNT publishes it as --mb-tab-h and the sheet reads that. One writer.

   FOUR INKS KEEP THEIR LITERALS, on purpose: the dim item ink, the hairline
   white, the foot ink and the held mark's amber. None of them equals a token
   in 01b_window.css, and inventing a token to make the file look finished
   would declare an alignment nobody ruled on. They are literals HERE, in one
   file, rather than literals spread across two JS modules. */

.gg-mb-strip{
  position:absolute; left:0; right:0; top:var(--safe); height:var(--mb-tab-h);
  z-index:6; display:flex; align-items:stretch; gap:2px; padding:0 6px;
  box-sizing:border-box; overflow-x:auto; overflow-y:hidden;
  -webkit-overflow-scrolling:touch; touch-action:pan-x;
  background:var(--win-bg); border-bottom:1px solid var(--win-edge-mid); }

.gg-mb-tab{
  flex:0 0 auto; display:flex; align-items:center; padding:0 10px;
  border-radius:var(--win-btn-radius); font:600 12px var(--win-chrome-font);
  color:var(--win-text); white-space:nowrap; cursor:pointer; }

.gg-mb-panel{
  position:absolute; top:calc(var(--safe) + var(--mb-tab-h)); left:6px; z-index:7;
  min-width:206px; max-width:min(84vw,320px); max-height:min(62vh,460px);
  overflow-y:auto; -webkit-overflow-scrolling:touch; display:none;
  padding:6px 0; box-sizing:border-box; touch-action:pan-y;
  background:var(--win-card-bg); border:1px solid var(--win-edge-strong);
  border-radius:var(--win-radius); box-shadow:var(--win-shadow); }

.gg-mb-group{
  padding:7px 12px 3px; font:700 9px var(--win-chrome-font); letter-spacing:1.2px;
  color:rgba(var(--win-accent-rgb),0.62); }

.gg-mb-sep{ height:1px; margin:5px 10px; background:rgba(255,255,255,0.09); }

.gg-mb-item{
  display:flex; align-items:center; justify-content:space-between; gap:10px;
  padding:8px 12px; font:13px var(--win-chrome-font); cursor:pointer;
  color:var(--win-text); }
.gg-mb-item--held{ color:rgba(190,205,225,0.42); }
.gg-mb-mark{ font:12px var(--win-chrome-font); color:rgba(255,205,90,0.5); }

.gg-mb-foot{
  margin-top:5px; padding:6px 12px 2px;
  border-top:1px solid rgba(255,255,255,0.09);
  font:9px var(--win-chrome-font); color:rgba(180,200,225,0.5); }

.gg-mb-strip::-webkit-scrollbar,.gg-mb-panel::-webkit-scrollbar{ width:4px; height:4px; }
.gg-mb-strip::-webkit-scrollbar-thumb,.gg-mb-panel::-webkit-scrollbar-thumb{
  background:rgba(var(--win-accent-rgb),0.35); border-radius:2px; }
.gg-mb-tab.on{ background:rgba(var(--win-accent-rgb),0.18); color:var(--win-accent-ink); }
.gg-mb-item:active{ background:rgba(var(--win-accent-rgb),0.16); }

/* ── THE BIND PICKER AND THE HOTKEYS PAGE ────────────────────────────────
   mb_bind.js and mb_hotkeys.js used to build twenty-three cssText strings
   between them. Every value below is the value that was there — nothing was
   aligned, merged or improved on the way across. Where a literal already
   equalled a Dark Window token it reads the token; where it did not, it
   stays a literal HERE rather than in two JS modules.

   KEYHEALTH'S FOUR COLOURS DID NOT MOVE. in_key-health.js owns them and is
   the one authority; the rows publish them as --kh-fill / --kh-line /
   --kh-text and these rules read those. A second copy in this sheet would
   be a second producer of a palette that already has one. */

.gg-mb-head{
  padding:9px 12px 5px; font:700 10px var(--win-chrome-font);
  letter-spacing:0.8px; color:var(--win-accent-ink); }

.gg-mb-note{
  padding:0 12px 7px; font:10px var(--win-chrome-font);
  color:rgba(180,200,225,0.7); line-height:1.4; }

.gg-mb-keyrow{ display:flex; gap:3px; margin:0 8px 3px; }

.gg-mb-key{
  flex:1; min-width:0; text-align:center; padding:8px 0; border-radius:5px;
  font:600 12px monospace; cursor:pointer; overflow:hidden;
  background:rgba(20,26,38,0.9); border:1px solid rgba(180,200,225,0.3);
  color:rgba(240,246,255,0.9); }
.gg-mb-key--taken{
  background:rgba(255,107,107,0.16); border-color:rgba(255,107,107,0.6);
  color:#ff9b9b; cursor:not-allowed; }
/* THE BOUND KEY MIXES TWO AMBERS AND ALWAYS DID. Its ink is exactly
   --win-warn-ink and reads it; its wash is 255,205,90, which is NOT
   255,215,127 and has no token. The mix is preserved, not resolved. */
.gg-mb-key--bound{
  background:rgba(255,205,90,0.14); border-color:rgba(255,205,90,0.55);
  color:var(--win-warn-ink); }

.gg-mb-btnrow{ display:flex; gap:6px; padding:8px 10px 4px; }
.gg-mb-footrow{ padding:8px 10px 4px; }

/* ONE BUTTON, FOUR TINTS. The four call sites passed four triples as JS
   strings; they are modifier classes now. Two of the four had a token and
   read it. The other two — the unbind red and the bind green — have none,
   and inventing one would declare an alignment nobody ruled on, so they are
   literals HERE, in the file that already keeps four such literals. */
.gg-mb-btn{
  flex:1; text-align:center; padding:8px 0; border-radius:7px;
  font:700 11px var(--win-chrome-font); cursor:pointer;
  --mb-btn-rgb:var(--win-accent-rgb);
  background:rgba(var(--mb-btn-rgb),0.12);
  border:1px solid rgba(var(--mb-btn-rgb),0.5);
  color:rgb(var(--mb-btn-rgb)); }
.gg-mb-btn--danger{ --mb-btn-rgb:255,107,107; }
.gg-mb-btn--go{ --mb-btn-rgb:127,255,170; }
.gg-mb-btn--warn{ --mb-btn-rgb:var(--win-warn-rgb); }

.gg-mb-act{
  display:flex; align-items:center; gap:9px; padding:7px 12px;
  font:12px var(--win-chrome-font); cursor:pointer; color:#dfe9f5; }
.gg-mb-act--dead{ color:rgba(190,205,225,0.45); }
.gg-mb-act-glyph{ flex:0 0 20px; text-align:center; }
.gg-mb-act-name{ flex:1; }
.gg-mb-act-tag{ font:9px var(--win-chrome-font); color:rgba(180,200,225,0.55); }
.gg-mb-act-tag--bad{ color:rgba(255,107,107,0.85); }

.gg-mb-warn{
  padding:10px 12px; font:11px var(--win-chrome-font);
  color:rgba(255,205,90,0.9); }

.gg-mb-legend{
  display:flex; flex-wrap:wrap; gap:5px 9px; padding:7px 12px 8px;
  border-bottom:1px solid rgba(255,255,255,0.09);
  font:9px var(--win-chrome-font); }
.gg-mb-legend-chip{
  display:flex; align-items:center; gap:4px; color:rgba(200,214,230,0.8); }
.gg-mb-legend-dot{
  width:9px; height:9px; border-radius:2px;
  background:var(--kh-fill); border:1px solid var(--kh-line); }

.gg-mb-section{
  padding:8px 12px 3px; font:700 9px var(--win-chrome-font);
  letter-spacing:1.1px; color:rgba(var(--win-accent-rgb),0.62); }
.gg-mb-section--gap{ padding-top:9px; }

.gg-mb-hkrow{
  display:flex; align-items:center; gap:9px; padding:5px 12px;
  font:11px var(--win-chrome-font); }
.gg-mb-hkrow--click{ cursor:pointer; }
.gg-mb-hkkey{
  flex:0 0 46px; text-align:center; padding:2px 0; border-radius:4px;
  font:700 11px monospace;
  background:var(--kh-fill,rgba(var(--win-accent-rgb),0.14));
  border:1px solid var(--kh-line,rgba(var(--win-accent-rgb),0.4));
  color:var(--kh-text,var(--win-accent-ink)); }
.gg-mb-hklabel{ flex:1; color:var(--kh-text,#dfe9f5); }
.gg-mb-hknote{
  font:9px var(--win-chrome-font); color:rgba(180,200,225,0.6);
  white-space:nowrap; }

.gg-mb-empty{
  padding:5px 12px; font:11px var(--win-chrome-font);
  color:rgba(180,200,225,0.6); }

.gg-mb-tally{
  margin-top:6px; padding:6px 12px 2px;
  border-top:1px solid rgba(255,255,255,0.09);
  font:9px var(--win-chrome-font); color:rgba(180,200,225,0.55);
  line-height:1.5; }
`;
    document.head.appendChild(s);
  },

  _toggle(i) {
    if (this._openTab === i) { this.close(); return; }
    this._openTab = i;
    this._paintTabs();
    this._fill(this._model()[i]);
    this._panel.style.display = 'block';
    // → mb_mount.md#toggle
    const tabEl = this._strip.children[i];
    if (tabEl) {
      const r = tabEl.getBoundingClientRect();
      const vw = window.innerWidth || 360;
      const want = Math.max(6, Math.min(r.left, vw - this._panel.offsetWidth - 6));
      this._panel.style.left = `${want}px`;
    }
  },

  close() {
    this._openTab = -1;
    if (this._panel) this._panel.style.display = 'none';
    this._paintTabs();
  },

  get isOpen() { return this._openTab >= 0; },

  _paintTabs() {
    if (!this._strip) return;
    [...this._strip.children].forEach((el, i) =>
      el.classList.toggle('on', i === this._openTab));
  },
};
