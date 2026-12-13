// → gv_registry.md#file
// @role: the module registry and resolveVariable — a dotted path to a get/set pair
const _registry = new Map();

// → gv_registry.md#read-scope
// ONE GETTER ANSWERS MANY QUESTIONS AND WAS ASKED EACH ONE SEPARATELY.
// pa_memory.json binds 18 paths into MemProbe.debugInfo. Every binding walked
// the path on its own, so the getter allocated its whole answer object 18 times
// per refresh and 17 were thrown away. 19 panels do this; 176 redundant getter
// calls per full read, several of them walking state.bodies to answer.
//
// A READ SCOPE fixes it without touching one getter or one panel JSON. The panel
// loop opens a scope, every intermediate object resolved inside it is memoised,
// the scope closes. 18 calls become 1.
//
// ru_01, AND THIS IS THE REASON IT IS SCOPED RATHER THAN PERMANENT. A cache that
// outlived the read would hand panels stale numbers — the instrument would stop
// tracking the experiment, which is worse than the instrument costing something.
// Nothing is memoised outside an open scope: with no scope, behaviour is
// byte-for-byte what it was before this existed.
//
// ONE READING PER SCOPE IS ALSO MORE CORRECT. Two bindings on one panel reading
// the same getter now see the SAME reading rather than two readings taken
// microseconds apart. A panel whose rows disagreed with each other was never
// showing a truth worth having.
let _scope = null;

export function openReadScope()  { _scope = new Map(); }
export function closeReadScope() { _scope = null; }
export function readScopeStats() { return _scope ? { open: true, memos: _scope.size } : { open: false, memos: 0 }; }

export const GovernorRegistry = {
  register(name, module) {
    _registry.set(name, module);
    console.log(`[Governor] Registered: ${name}`);
  },
  get(name) {
    return _registry.get(name);
  },
  has(name) {
    return _registry.has(name);
  },
  clear() {
    _registry.clear();
  }
};

export function resolveVariable(path) {
  if (!path || typeof path !== 'string') {
    console.warn('[Governor] resolveVariable: invalid path', path);
    return null;
  }

  const parts = path.split('.');
  if (parts.length < 2) {
    console.warn('[Governor] resolveVariable: path must be "Module.prop"', path);
    return null;
  }

  const moduleName = parts[0];
  const propPath   = parts.slice(1);

  const module = _registry.get(moduleName);
  if (!module) {
    console.warn(`[Governor] resolveVariable: unknown module "${moduleName}"`, path);
    return null;
  }

  // → gv_registry.md#resolvevariable
  if (moduleName === 'ManualOverrides' && propPath.length === 2 && propPath[1] === 'value') {
    const key = propPath[0];
    return {
      get:       ()  => module[key]?.value,
      set:       (v) => module.set(key, v),
      reset:     ()  => module.reset(key),
      manualKey: key,
    };
  }

  return {
    get: () => {
      let obj = module;
      // → gv_registry.md#memo
      // Memoises the INTERMEDIATE objects, never the leaf. `MemProbe.debugInfo`
      // is cached and reused by all 18 of its bindings; `.totalMB` is read off
      // that cached object each time, which costs a property access and cannot
      // go stale within the scope because the object it reads from cannot.
      for (let i = 0; i < propPath.length; i++) {
        if (obj == null) return undefined;
        const p = propPath[i];
        const last = i === propPath.length - 1;
        if (_scope && !last) {
          const k = moduleName + '.' + propPath.slice(0, i + 1).join('.');
          if (_scope.has(k)) { obj = _scope.get(k); continue; }
          obj = obj[p];
          _scope.set(k, obj);
          continue;
        }
        obj = obj[p];
      }
      return obj;
    },
    set: (v) => {
      let obj = module;
      for (let i = 0; i < propPath.length - 1; i++) {
        if (obj == null) return;
        obj = obj[propPath[i]];
      }
      if (obj != null) {
        const last   = propPath[propPath.length - 1];
        const oldVal = obj[last];
        obj[last]    = v;
        console.log(`[Governor] ${path}: ${oldVal} → ${v}`);
      }
    }
  };
}
