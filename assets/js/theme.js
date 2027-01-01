/**
 * HashmiTools.com — Unified Light Theme Manager v4.0
 * Enforces crisp Light Mode (#F8FAFC canvas, #FFFFFF surfaces, #2563EB Royal Blue)
 * across every page while preserving window.HashmiTheme compatibility.
 */
(function () {
  'use strict';

  var MODE_KEY = 'hashmi_mode';
  var ACCENT_KEY = 'hashmi_accent';
  var DEFAULT_MODE = 'light';
  var DEFAULT_ACCENT = 'blue';

  var ACCENTS = {
    blue:   { name: 'Royal Blue',    primary: '#2563EB', dark: '#1D4ED8', tint: '#EFF6FF' },
    purple: { name: 'Indigo',        primary: '#4F46E5', dark: '#4338CA', tint: '#EEF2FF' },
    green:  { name: 'Emerald',       primary: '#059669', dark: '#047857', tint: '#ECFDF5' },
    teal:   { name: 'Teal',          primary: '#0D9488', dark: '#0F766E', tint: '#F0FDFA' },
    rose:   { name: 'Rose',          primary: '#E11D48', dark: '#BE123C', tint: '#FFF1F2' },
    orange: { name: 'Amber',         primary: '#D97706', dark: '#B45309', tint: '#FFFBEB' },
  };

  function store(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }

  function hexToRgb(hex) {
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    return r + ',' + g + ',' + b;
  }

  var CURRENT_YEAR = new Date().getFullYear();
  window.CURRENT_YEAR = CURRENT_YEAR;

  function updateFooterYears() {
    document.querySelectorAll('footer p, .footer-bottom p, .ht-footer-bottom p, [data-current-year]').forEach(function (el) {
      if (el.hasAttribute('data-current-year')) {
        el.textContent = String(CURRENT_YEAR);
        return;
      }
      if (/©\s*20\d{2}/.test(el.innerHTML)) {
        el.innerHTML = el.innerHTML.replace(/©\s*20\d{2}/g, '© ' + CURRENT_YEAR);
      }
    });
  }

  function applyMode() {
    var root = document.documentElement;
    root.setAttribute('data-mode', 'light');
    root.setAttribute('data-theme', 'light');
    root.style.colorScheme = 'light';
    store(MODE_KEY, 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#F8FAFC');
    return 'light';
  }

  function applyAccent() {
    var ac = ACCENTS[DEFAULT_ACCENT];
    document.documentElement.setAttribute('data-accent', DEFAULT_ACCENT);
    store(ACCENT_KEY, DEFAULT_ACCENT);

    // Skip injecting duplicate style tag when light theme CSS is already active
    var hasInlined = document.getElementById('ht-inlined-css');
    if (hasInlined) return DEFAULT_ACCENT;

    var id = 'ht-accent-vars';
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      var head = document.head || document.getElementsByTagName('head')[0];
      head.appendChild(el);
    }
    var vars = [
      'color-scheme:light',
      '--bg-primary:#F8FAFC',
      '--bg-secondary:#F1F5F9',
      '--bg-card:#FFFFFF',
      '--bg-glass:#EFF6FF',
      '--bg-hover:#F1F5F9',
      '--text-primary:#0F172A',
      '--text-secondary:#334155',
      '--text-muted:#475569',
      '--border-color:#E2E8F0',
      '--border-glass:#E2E8F0',
      '--accent:' + ac.primary,
      '--accent-primary:' + ac.primary,
      '--accent-hover:' + ac.dark,
      '--accent-tint:' + ac.tint,
      '--accent-rgb:' + hexToRgb(ac.primary),
      '--gradient-main:linear-gradient(135deg,' + ac.primary + ',' + ac.dark + ')',
      '--accent-blue:' + ac.primary,
      '--accent-purple:#4F46E5',
      '--accent-cyan:#0D9488'
    ].join(';');

    el.textContent =
      ':root,html,[data-mode="light"],[data-mode="dark"],[data-theme="light"],[data-theme="dark"]{' + vars + '}';
    return DEFAULT_ACCENT;
  }

  function setMode() { return applyMode(); }
  function setAccent() { return applyAccent(); }
  function toggleMode() { return applyMode(); }
  function openPicker() {}
  function closePicker() {}

  window.toggleTheme = toggleMode;
  window.setTheme = setMode;

  applyMode();
  applyAccent();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateFooterYears);
  } else {
    updateFooterYears();
  }

  window.HashmiTheme = {
    setMode: setMode,
    setAccent: setAccent,
    toggle: toggleMode,
    openPicker: openPicker,
    closePicker: closePicker,
    updateFooterYears: updateFooterYears,
    currentYear: CURRENT_YEAR,
    get mode() { return DEFAULT_MODE; },
    get accent() { return DEFAULT_ACCENT; },
    accents: ACCENTS,
  };
})();
