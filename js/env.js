// ===== Environment: production (hondacy.github.io/mati-matka) or the staging copy (…/mati-matka-staging) =====
// Loaded FIRST on every page. Both sites share one origin (hondacy.github.io), and so one localStorage – testing on
// staging must never touch a child's real progress. On staging every storage key gets the prefix "stg:", a small
// "גרסת בדיקה" badge shows – tapping it opens the test drawer (js/devtools.js) – and (by tools/deploy.sh --staging)
// Google Tag Manager is not loaded at all.
// BUILD is stamped by tools/deploy.sh: "<source commit> <date>".
const BUILD = 'dbb1355 2026-12-09';
const ENV = { staging: /-staging(\/|$)/.test(location.pathname) };
if (ENV.staging) {
  const P = 'stg:', S = Storage.prototype, get = S.getItem, set = S.setItem, del = S.removeItem;
  S.getItem = function (k) { return get.call(this, P + k); };
  S.setItem = function (k, v) { return set.call(this, P + k, v); };
  S.removeItem = function (k) { return del.call(this, P + k); };
  try { window.DEV_OPEN = sessionStorage.getItem('mm_dev_open') === '1'; } catch (e) {}   // the test drawer's "open all missions"
  const devSrc = (document.currentScript ? document.currentScript.src : '').replace(/env\.js.*$/, 'devtools.js');
  addEventListener('DOMContentLoaded', () => {
    // the badge is also the button of the test drawer (js/devtools.js, loaded only here, only when tapped)
    const b = document.createElement('button');
    b.id = 'stgBadge'; b.type = 'button'; b.setAttribute('aria-label', 'גרסת בדיקה – פתיחת מגירת הבדיקה');
    b.textContent = '🧪 גרסת בדיקה' + (BUILD.startsWith('__') ? '' : ' · ' + BUILD.split(' ')[0]) + ' 🛠️';
    b.style.cssText = 'position:fixed;right:6px;bottom:6px;z-index:10000;background:#ffc83c;color:#2d3454;font:700 12px/1.6 sans-serif;padding:3px 10px;border-radius:12px;border:2px solid #2d3454;cursor:pointer;opacity:.95';
    b.onclick = (e) => { e.stopPropagation();
      if (window.DEVTOOLS) return DEVTOOLS.toggle();
      const s = document.createElement('script'); s.src = devSrc; document.head.appendChild(s); };
    document.body.appendChild(b);
  });
}
