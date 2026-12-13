// → pn_build.md#file
// @role: buildLines — ONE method, 407 lines. The largest single body in the panel and the next thing to decompose

import { DEBUG_STATE } from '../de_state.js';
import { resolveVariable } from '../../core/co_governor.js';
import { ControlType } from '../de_controls.js';
export const BUILD = class {
  buildLines(data) {
    const s = DEBUG_STATE.style;
    const lines = [];
    let currentSection = null;    // → pn_build.md#currentsection
    let sectionSkipping = false;  // → pn_build.md#sectionskipping

    // → pn_build.md#buildlines
    if (!this._lineMemo) this._lineMemo = new Map();
    let _cfgIdx = -1;

    for (const line of this.config.lines || []) {
      _cfgIdx++;

      const _rev = line.refreshEvery | 0;
      if (_rev > 1) {
        const memo = this._lineMemo.get(_cfgIdx) || { tick: -1, rows: null };
        memo.tick++;
        if (memo.rows && memo.tick % _rev !== 0) {
          for (const r of memo.rows) lines.push(r);
          this._lineMemo.set(_cfgIdx, memo);
          continue;
        }
        memo._captureFrom = lines.length;
        this._lineMemo.set(_cfgIdx, memo);
      }

      if (line.type === 'sectionHeader') {
        const key       = line.key || line.text;
        const collapsed = this._collapsedSections.has(key);
        currentSection  = key;
        sectionSkipping = collapsed;

        let sectionTotal = null;
        if (collapsed && line.totalSource) {
          const src = this._resolveValue(line.totalSource, data);
          if (typeof src === 'object' && src !== null) {
            sectionTotal = Object.values(src).reduce((a, b) => a + (Number(b) || 0), 0);
          } else if (typeof src === 'number') {
            sectionTotal = src;
          }
        }

        lines.push({
          isSectionHeader: true,
          key,
          label:     line.text,
          collapsed,
          total:     sectionTotal,
          color:     s.textDim,
          bold:      false,
        });
        continue;
      }

      if (sectionSkipping) continue;

      switch (line.type) {
        case 'header': {
          const value = this._resolveValue(line.value, data);
          const suffix = line.suffix ? this._resolveValue(line.suffix, data) : '';
          lines.push({
            isTitleBand: true,
            label: line.text,
            color: s[line.color] || s.accent,
            bold: true,
          });
          const valStr = line.valueSuffix ? `${value}${line.valueSuffix}` : String(value ?? '');
          if (valStr !== '' && valStr !== 'undefined') {
            lines.push({
              label: suffix ? String(suffix) : '',
              value: valStr,
              color: s[line.color] || s.accent,
              bold: line.bold ?? true,
            });
          }
          break;
        }

        case 'display': {
          let value = this._resolveValue(line.value, data);
          if (line.format === 'ms') value = `${Number(value).toFixed(1)}ms`;
          else if (line.format === 'fixed2') value = Number(value).toFixed(2);
          else if (line.format === 'onoff') value = value ? 'ON' : 'OFF';
          else if (line.format === 'ratio') value = `1:${value}`;
          else if (line.format === 'guardian') value = value ? `α${data?.guardianAlpha || '0.00'}` : 'idle';
          else if (line.format === 'dirty') value = value ? 'dirty' : 'clean';
          else value = String(value);

          let color = s[line.color] || s.textDim;
          if (line.warn) {
            const threshold = this._resolveValue(line.warn.threshold, data);
            const rawValue = this._resolveValue(line.value, data);
            if (rawValue > threshold) color = line.warn.color;
          }

          lines.push({
            label: line.text,
            value,
            color,
            small: line.small ?? false
          });
          break;
        }

        case 'msProbeRow': {
          const row = data?.[line.label];
          if (!row) {
            lines.push({ label: line.label, value: 'no data', color: s.textFaint, small: true });
          } else {
            lines.push({
              label: line.label,
              value: `${row.last}  ${row.avg}  ${row.max}`,
              color: row.avg > 8 ? 'rgba(255,100,80,0.9)' : row.avg > 4 ? 'rgba(255,200,80,0.9)' : s.textDim,
              small: true
            });
          }
          break;
        }

        case 'msProbeTree': {
          if (!data || typeof data !== 'object') break;
          const labels = Object.keys(data);
          if (labels.length === 0) break;
          const labelSet = new Set(labels);
          const kidsOf = new Map();           // → pn_build.md#kidsof
          const roots  = [];
          for (const l of labels) {
            let parent = null;
            let cut = l.lastIndexOf('.');
            while (cut > 0) {
              const pre = l.slice(0, cut);
              if (labelSet.has(pre)) { parent = pre; break; }
              cut = pre.lastIndexOf('.');
            }
            if (parent) {
              if (!kidsOf.has(parent)) kidsOf.set(parent, []);
              kidsOf.get(parent).push(l);
            } else {
              roots.push(l);
            }
          }
          const heat = (avg) =>
            avg > 8 ? 'rgba(255,100,80,0.9)' : avg > 4 ? 'rgba(255,200,80,0.9)' : s.textDim;
          const distMode = (() => {
            try { return (window._ManualOverrides?.get('msProbeView', 0) | 0) === 1; } catch (_) { return false; }
          })();
          const fmtTiming = (r) => `${r.last}  ${r.avg}  ${r.max}`;
          const fmtDist = (r) => {
            const n = r.n ?? 0;
            const crowd = Number.isFinite(r.crowd) ? r.crowd.toFixed(2) : '—';
            const p = r.packs || [];
            const spread = p.length >= 2 ? `${p[0]}\u2192${p[p.length - 1]}` : (p.length === 1 ? `${p[0]}` : '\u2014');
            return `${n}  ${crowd}  ${spread}`;
          };
          const fmt = (r) => (distMode ? fmtDist(r) : fmtTiming(r));

          roots.sort((a, b) => (data[b]?.avg || 0) - (data[a]?.avg || 0));
          if (!this._seenGroupKeys) this._seenGroupKeys = new Set();

          const emit = (label, depth) => {
            const row  = data[label];
            const kids = kidsOf.get(label);
            const short = depth === 0 ? label : label.slice(label.lastIndexOf('.') + 1);
            const indent = '  '.repeat(depth);

            if (kids && kids.length > 0) {
              const key = `probe:${label}`;
              if (!this._seenGroupKeys.has(key)) {
                this._seenGroupKeys.add(key);
                if (line.collapsedByDefault !== false) this._collapsedSections.add(key);
              }
              const collapsed = this._collapsedSections.has(key);
              lines.push({
                isSectionHeader: true,
                key,
                label: indent + short,
                collapsed,
                total: null,
                headerValue: row ? fmt(row) : '',
                headerColor: row ? heat(row.avg) : s.textFaint,
                color: s.textDim,
                bold: false,
              });
              if (collapsed) return;

              kids.sort((a, b) => (data[b]?.avg || 0) - (data[a]?.avg || 0));
              // → pn_build.md#emit
              const mark = kids.length >= 2;
              let childTotal = 0;
              for (const k of kids) childTotal += data[k]?.total || 0;
              const pCalls = row?.calls || 0;
              const self = (row && pCalls > 0)
                ? +((((row.total || 0) - childTotal) / pCalls)).toFixed(3)
                : 0;

              kids.forEach((k, i) => {
                const kr = data[k];
                const kShort = k.slice(label.length + 1);
                const pre = mark && i === 0 ? '▲ ' : (mark && i === kids.length - 1 && !(kidsOf.get(k)?.length) ? '▽ ' : '');
                if (kidsOf.get(k)?.length) {
                  emit(k, depth + 1);
                } else {
                  lines.push({
                    label: '  '.repeat(depth + 1) + pre + kShort,
                    value: kr ? fmt(kr) : '—',
                    color: kr ? heat(kr.avg) : s.textFaint,
                    small: true,
                  });
                }
              });
              if (self > 0.05) {
                lines.push({
                  label: '  '.repeat(depth + 1) + '(self)',
                  value: `${self} avg`,
                  color: s.textFaint,
                  small: true,
                });
              }
            } else {
              lines.push({
                label: indent + short,
                value: row ? fmt(row) : '—',
                color: row ? heat(row.avg) : s.textFaint,
                small: true,
              });
            }
          };

          for (const r of roots) emit(r, 0);
          break;
        }

        case 'divider': {
          lines.push({
            label: line.text || '──',
            value: '',
            color: s.textFaint,
            small: true
          });
          break;
        }

        case 'groupedDisplayMap': {
          const source = this._resolveValue(line.source, data);
          if (!source || typeof source !== 'object') break;
          const sep = line.separator || ' ∙ ';

          const groups = new Map();    // → pn_build.md#groups
          for (const [k, v] of Object.entries(source)) {
            if (line.filter === 'positive' && !(v > 0)) continue;
            const idx = k.indexOf(sep);
            const prefix  = idx === -1 ? k : k.slice(0, idx);
            const subKey  = idx === -1 ? '' : k.slice(idx + sep.length);
            if (!groups.has(prefix)) groups.set(prefix, []);
            groups.get(prefix).push({ subKey, value: v });
          }

          let groupEntries = [...groups.entries()];
          if (line.sortGroups === 'desc') {
            groupEntries.sort((a, b) => {
              const totalA = a[1].reduce((s, r) => s + (Number(r.value) || 0), 0);
              const totalB = b[1].reduce((s, r) => s + (Number(r.value) || 0), 0);
              return totalB - totalA;
            });
          }

          for (const [prefix, rows] of groupEntries) {
            const key = `${line.key || 'group'}:${prefix}`;
            if (!this._seenGroupKeys) this._seenGroupKeys = new Set();
            if (!this._seenGroupKeys.has(key)) {
              this._seenGroupKeys.add(key);
              if (line.collapsedByDefault !== false) this._collapsedSections.add(key);
            }
            const collapsed = this._collapsedSections.has(key);
            const total     = rows.reduce((s, r) => s + (Number(r.value) || 0), 0);

            lines.push({
              isSectionHeader: true,
              key,
              label: prefix,
              collapsed,
              total,
              color: s.textDim,
              bold: false,
            });

            if (!collapsed) {
              for (const row of rows) {
                lines.push({
                  label: row.subKey || prefix,
                  value: String(row.value),
                  color: s.textDim,
                  small: true,
                });
              }
            }
          }
          break;
        }

        case 'displayMap': {
          const source = this._resolveValue(line.source, data);
          if (!source || typeof source !== 'object') break;
          const labels = line.labels ? this._resolveValue(line.labels, data) : null;
          let entries = Object.entries(source);
          if (line.filter === 'positive') entries = entries.filter(([, v]) => v > 0);
          if (line.sort === 'desc') entries.sort((a, b) => b[1] - a[1]);
          for (const [k, v] of entries) {
            lines.push({
              label: labels?.[k] || k,
              value: String(v),
              color: s.textDim
            });
          }
          break;
        }

        case 'buttons':
        case 'slider':
        case 'knob':
        case 'dropdown':
        case 'checkbox':
        case 'color': {
          const ctrl = this._controls.find(c => c.config === line);
          if (!ctrl) break;
          const value = ctrl.variable.get();
          if (ctrl.state && !ctrl.state.dragging &&
              (ctrl.type === ControlType.KNOB || ctrl.type === ControlType.SLIDER || ctrl.type === ControlType.CHECKBOX)) {
            ctrl.state.value = value;
          }
          let displayVal;
          if (ctrl.governor) {
            displayVal = ctrl.governor.label;
          } else if (ctrl.type === ControlType.CHECKBOX) {
            displayVal = (value === true || Number(value) >= 0.5) ? '●' : '○';
          } else if (ctrl.type === ControlType.DROPDOWN) {
            const opt = ctrl.config.options?.find(o => (typeof o === 'object' ? o.value : o) === value);
            displayVal = opt ? (typeof opt === 'object' ? opt.label : opt) : String(value);
          } else if (ctrl.type === ControlType.COLOR_PICKER) {
            displayVal = String(value);
          } else {
            displayVal = Number.isFinite(value) ? (Number.isInteger(value) ? value : value.toFixed(2)) : '?';
          }
          lines.push({
            label: line.text,
            value: displayVal,
            color: s.textDim
          });
          break;
        }
      }
      const _rev2 = line.refreshEvery | 0;
      if (_rev2 > 1) {
        const memo = this._lineMemo.get(_cfgIdx);
        if (memo && memo._captureFrom !== undefined) {
          memo.rows = lines.slice(memo._captureFrom);
          delete memo._captureFrom;
        }
      }
    }

    return lines;
  }
}.prototype;
