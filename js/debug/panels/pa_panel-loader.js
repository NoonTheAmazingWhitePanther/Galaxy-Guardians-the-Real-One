// → pa_panel-loader.md#file
// @role: assembles the debug panel config from ONE JSON PER PANEL instead of a ~1000-line monolith, so adding, handing over or diffing a panel touches one file

import { UpdateFeed } from '../../ui/ui_update-feed.js';

export async function loadPanelConfigs(baseUrl) {
  const manifestRes = await fetch(`${baseUrl}this_manifest.json`);
  if (!manifestRes.ok) throw new Error(`HTTP ${manifestRes.status} loading panel manifest`);
  const manifest = await manifestRes.json();    // → pa_panel-loader.md#manifest

  const results = await Promise.all(manifest.map(async (filename) => {
    try {
      const res = await fetch(`${baseUrl}${filename}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const cfg = await res.json();
      // → pa_panel-loader.md#results
      delete cfg.description;
      return cfg;
    } catch (err) {
      console.warn(`[PanelLoader] Failed to load panel "${filename}":`, err);
      try { UpdateFeed.error(`‼ PANEL NOT LOADED: ${filename} — its rows + manuals are MISSING!`); } catch (_) {}
      return null;
    }
  }));

  const panels = results.filter(Boolean);

  // → pa_panel-loader.md#loadpanelconfigs
  const seenIds = new Map();
  for (let i = 0; i < panels.length; i++) {
    const cfg = panels[i], filename = manifest[results.indexOf(cfg)] || cfg.id;
    if (!cfg.page) {
      try { UpdateFeed.warn(`⚠ PANEL ${filename} declares no page — filed under CONFIG`); } catch (_) {}
    }
    if (seenIds.has(cfg.id)) {
      try { UpdateFeed.warn(`⚠ DUPLICATE PANEL ID "${cfg.id}": ${filename} vs ${seenIds.get(cfg.id)} — one silently wins`); } catch (_) {}
    } else seenIds.set(cfg.id, filename);
  }

  return { panels };
}
