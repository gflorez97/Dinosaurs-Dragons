/* Dinosaurs & Dragons — Accessibility & UX Preferences (Reduced Motion, Haptics, Sound) */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'dd_prefs_v1';

  function detectSystemReducedMotion() {
    try {
      return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_e) {
      return false;
    }
  }

  function load() {
    const defaults = {
      reducedMotion: detectSystemReducedMotion(),
      haptics: true,
      muted: false,
      aiDifficulty: 'normal'
    };
    try {
      const raw = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        reducedMotion: typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : defaults.reducedMotion,
        haptics: typeof parsed.haptics === 'boolean' ? parsed.haptics : defaults.haptics,
        muted: typeof parsed.muted === 'boolean' ? parsed.muted : defaults.muted,
        aiDifficulty: ['easy', 'normal', 'hard'].includes(parsed.aiDifficulty) ? parsed.aiDifficulty : 'normal'
      };
    } catch (_e) {
      return defaults;
    }
  }

  let prefs = load();

  function save() {
    try {
      if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_e) { /* ignore */ }
  }

  function apply() {
    if (global.document && global.document.body) {
      global.document.body.classList.toggle('reduced-motion', Boolean(prefs.reducedMotion));
    }
    if (global.DDAudio && typeof global.DDAudio.setMuted === 'function') {
      global.DDAudio.setMuted(Boolean(prefs.muted));
    }
  }

  function get() {
    return Object.assign({}, prefs);
  }

  function set(patch) {
    prefs = Object.assign({}, prefs, patch || {});
    save();
    apply();
    return get();
  }

  function toggle(key) {
    if (!(key in prefs)) return get();
    return set({ [key]: !prefs[key] });
  }

  function haptic(pattern) {
    if (!prefs.haptics || prefs.reducedMotion) return false;
    try {
      if (global.navigator && typeof global.navigator.vibrate === 'function') {
        global.navigator.vibrate(pattern || 18);
        return true;
      }
    } catch (_e) { /* ignore */ }
    return false;
  }

  function reload() {
    prefs = load();
    apply();
    return get();
  }

  if (global.document && global.document.readyState === 'loading') {
    global.document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }

  global.DDPrefs = { get, set, toggle, apply, reload, haptic };
})(window);
