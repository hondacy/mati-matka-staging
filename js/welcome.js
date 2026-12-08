// ===== Shared by all parts: a one-time welcome / pilot-feedback message and a small "install the app" banner =====
const FEEDBACK_EMAIL = 'devforops@gmail.com';
const FEEDBACK_URL = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent("לגבי אפליקציית 'מתי מטקה'")}`;
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

// ---------- welcome (first visit only, shared by all parts) ----------
function showWelcome(onClose) {
  const box = document.createElement('div');
  box.className = 'welcome-overlay';
  box.innerHTML = `<div class="welcome" role="dialog" aria-modal="true" aria-labelledby="welcomeTitle">
      <img class="welcome-mascot" src="${typeof ROOT !== 'undefined' ? ROOT : ''}img/mascot.svg" alt=""><h2 id="welcomeTitle">מתי מטקה</h2>
      <p>ברוכים הבאים! זו אפליקציה לתרגול מתמטיקה בדרך של משחק, שבנויה לפי ספרי הלימוד <b>"שבילים פלוס"</b>.</p>
      <p>כל פרק בספר הוא משימה: צופים בסרטון קצר, משחקים ועונים על חידון – ובונים יחד את טיל החץ, חלק אחרי חלק.</p>
      <p class="pilot">🧪 האפליקציה נמצאת כרגע <b>בפיילוט</b>, ולכן נשמח מאוד לשמוע מכם: מה אהבתם, מה לא עבד ומה כדאי להוסיף.</p>
      <a class="btn ghost feedback-btn" href="${FEEDBACK_URL}">✉️ שליחת משוב</a>
      <div class="row"><button class="btn green" id="welcomeGo">יאללה, מתחילים! 🚀</button></div>
    </div>`;
  document.body.appendChild(box);
  const close = () => { lsSet('mm_welcome_seen', '1'); box.remove(); onClose && onClose(); };
  box.querySelector('#welcomeGo').onclick = close;
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  setTimeout(() => box.querySelector('#welcomeGo').focus(), 50);
}

// ---------- install banner ----------
let deferredInstall = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function showInstallBanner() {
  if (isStandalone() || lsGet('mm_install_dismissed') || document.querySelector('.install-banner')) return;
  if (!deferredInstall && !isIOS()) return; // the browser can't install it (or already offered)
  const bar = document.createElement('div');
  bar.className = 'install-banner';
  bar.innerHTML = deferredInstall
    ? `<span>📲 אפשר להתקין את האפליקציה במכשיר</span><button class="ib-go">התקנה</button><button class="ib-x" aria-label="סגירה">✕</button>`
    : `<span>📲 להתקנה: לחצו על <b>שיתוף</b> ואז <b>"הוספה למסך הבית"</b></span><button class="ib-x" aria-label="סגירה">✕</button>`;
  document.body.appendChild(bar);
  requestAnimationFrame(() => bar.classList.add('show'));
  const hide = (remember) => { if (remember) lsSet('mm_install_dismissed', '1'); bar.classList.remove('show'); setTimeout(() => bar.remove(), 400); };
  bar.querySelector('.ib-x').onclick = () => hide(true);
  const go = bar.querySelector('.ib-go');
  if (go) go.onclick = async () => {
    const ev = deferredInstall; deferredInstall = null;
    if (!ev) return hide(false);
    ev.prompt();
    try { const r = await ev.userChoice; hide(r.outcome !== 'accepted' ? true : false); } catch (e) { hide(false); }
  };
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); deferredInstall = e;
  if (lsGet('mm_welcome_seen')) showInstallBanner();
});
window.addEventListener('appinstalled', () => { document.querySelector('.install-banner')?.remove(); lsSet('mm_install_dismissed', '1'); });

// first visit: welcome first, then the install banner
if (!lsGet('mm_welcome_seen')) showWelcome(() => setTimeout(showInstallBanner, 600));
else setTimeout(showInstallBanner, 1200);
