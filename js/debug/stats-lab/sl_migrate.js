// → sl_migrate.md#file
// @role: migrateFixedStats — 73 lines that run ONCE, turning the inherited fixed Stats rings into authored rows. Delete this file, not a region, when it is done

import { Stats } from '../de_stats.js';
import { _engine } from './sl_util.js';
import { _rows } from './sl_rows.js';
export const MIGRATE = {
  // → sl_migrate.md#migrate
  migrateFixedStats() {
    const FLAG = 'gg-statslab-migrated-v1';

    const DEFS = [
      ['rendering', 'fps',         'RENDER FPS',           'rgba(120,220,255,0.9)'],
      ['rendering', 'frameMs',     'FRAME MS',             'rgba(255,200,120,0.9)'],
      ['rendering', 'renderMs',    'DRAW ms',              'rgba(200,160,255,0.9)'],
      ['physics',   'springMs',    'SPRING ms',            'rgba(160,255,180,0.9)'],
      ['physics',   'collMs',      'COLLISION ms',         'rgba(255,140,120,0.9)'],
      ['physics',   'gravMs',      'GRAVITY ms',           'rgba(120,200,255,0.9)'],
      ['cycles',    'cacheMs',     'FUTURECACHE pump ms',  'rgba(255,180,120,0.9)'],
      ['cycles',    'queopsMs',    'QUEOPS ms',            'rgba(160,220,255,0.9)'],
      ['cycles',    'frameMs',     'FRAME ms (total)',     'rgba(255,200,120,0.9)'],
      ['updates',   'gravFieldMs', 'GRAV GRID ms',         'rgba(120,200,255,0.9)'],
      ['updates',   'physicsMs',   'PHYSICS ms',           'rgba(160,255,180,0.9)'],
      ['updates',   'snapshotMs',  'SNAPSHOT ms',          'rgba(255,180,120,0.9)'],
      ['updates',   'dormMs',      'DORMANCY ms',          'rgba(200,160,255,0.9)'],
    ];

    // → sl_migrate.md#migratefixedstats
    let seeded = false;
    try { seeded = !!localStorage.getItem(FLAG); } catch (_) {}

    let made = 0;
    for (const [page, key, label, color] of DEFS) {
      if (!_engine.has(key)) {
        this.registerEngineSource(
          key, label,
          () => { try { return Stats.summary(key)?.cur ?? 0; } catch (_) { return 0; } },
          undefined,
          () => { try { return Stats.series(key) || []; } catch (_) { return []; } },
        );
      }
      if (seeded) continue;
      const id = `stat_${page}_${key}`;
      if (_rows.some(r => r.id === id)) continue;
      this.addRow({ id, name: label, page, color, op: 'value', chartType: 'line',
                    a: { kind: 'engine', src: key } });
      made++;
    }
    if (!seeded) { try { localStorage.setItem(FLAG, '1'); } catch (_) {} }
    return made;
  },
};
