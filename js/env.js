// ===== Environment: production (hondacy.github.io/mati-matka) or the staging copy (…/mati-matka-staging) =====
// Loaded FIRST on every page. Both sites share one origin (hondacy.github.io), and so one localStorage – testing on
// staging must never touch a child's real progress. On staging every storage key gets the prefix "stg:", a small
// "גרסת בדיקה" badge shows, and (by tools/deploy.sh --staging) Google Tag Manager is not loaded at all.
// BUILD is stamped by tools/deploy.sh: "<source commit> <date>".
const BUILD = '698145c 2026-12-09';
const ENV = { staging: /-staging(\/|$)/.test(location.pathname) };
if (ENV.staging) {
  const P = 'stg:', S = Storage.prototype, get = S.getItem, set = S.setItem, del = S.removeItem;
  S.getItem = function (k) { return get.call(this, P + k); };
  S.setItem = function (k, v) { return set.call(this, P + k, v); };
  S.removeItem = function (k) { return del.call(this, P + k); };
  addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('div');
    b.textContent = '🧪 גרסת בדיקה' + (BUILD.startsWith('__') ? '' : ' · ' + BUILD.split(' ')[0]);
    b.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:9999;background:#ffc83c;color:#2d3454;font:700 11px/1.6 sans-serif;padding:1px 8px;border-radius:10px;pointer-events:none;opacity:.9';
    document.body.appendChild(b);
  });
}
