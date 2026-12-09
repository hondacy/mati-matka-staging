// ===== Registry of all the games (parts) – the single source of truth for names shown on the hub AND inside each part =====
// title / sub are shown word-for-word on the hub card and as the heading of the part's home screen (viewMap).
// Folders are grouped by grade (g4/, g5/ …) – the grade itself is NEVER shown to the child (so older kids who need it aren't put off).
// On screen, each grade is a "world" named after its first part.
const COLLECTIONS = [
  { id: 'g4', title: 'בונים את טיל החץ!', sub: 'מהמעבדה, דרך החלל והירח – ועד השביטים', icon: 'img/world-g4.svg' }
];
// the site root, worked out from where this file was loaded (works from the hub, from g4/b10-p1/ and from any deeper folder)
const ROOT = (document.currentScript && document.currentScript.src || '').replace(/js\/parts\.js(\?.*)?$/, '') || '/';
const PARTS = [
  {
    id: 'g4-b10-p1', internal: "כיתה ד' ספר 10 חלק 1", label: "חלק א'", coll: 'g4', path: 'g4/b10-p1/', icon: 'img/part1.svg',
    title: 'בונים את טיל החץ!', sub: 'מתחילים במעבדה למטה וטסים עד החלל!',
    book: 'ספר 10', key: 'mm_progress_v1', total: 5,
    topics: ['שברים – חלק א׳', 'המספרים עד מיליון', 'גימטרייה', 'חוקיות – דגמים חוזרים', 'קבוצות ויוצא מן הכלל']
  },
  {
    id: 'g4-b10-p2', internal: "כיתה ד' ספר 10 חלק 2", label: "חלק ב'", coll: 'g4', path: 'g4/b10-p2/', icon: 'img/part2.svg',
    title: 'מנווטים למטרה!', sub: 'הטיל כבר בחלל. פוגעים בכל המטרות הזזות!',
    book: 'ספר 10', key: 'mm_progress_g4b10p2', total: 5,
    topics: ['זוויות ושעון', 'ישר המספרים, עיגול ואומדן', 'חיבור וחיסור עם המרה', 'כפל וחילוק עד 200 בעל פה', 'מספרים גדולים ממיליון']
  },
  {
    id: 'g4-b11-p1', internal: "כיתה ד' ספר 11 חלק 1", label: "חלק ג'", coll: 'g4', path: 'g4/b11-p1/', icon: 'img/part3.svg',
    title: 'בונים בסיס על הירח!', sub: 'נוחתים על הירח ובונים בסיס – מודול אחרי מודול!',
    book: 'ספר 11', key: 'mm_progress_g4b11p1', total: 5,
    topics: ['השוואת שברים', 'חיבור וחיסור שברים', 'כפל וחילוק – חוק הפילוג וכפל במאונך', 'סימני התחלקות ב־3, ב־6 וב־9', 'בעיות מילוליות דו־שלביות']
  },
  {
    id: 'g4-b12-p1', internal: "כיתה ד' ספר 12 חלק 1", label: "חלק ד'", coll: 'g4', path: 'g4/b12-p1/', icon: 'img/part4.svg',
    title: 'כורים אבני חן בשביטים!', sub: 'תופסים שביטים ליד הירח, חופרים פנימה – ומוצאים אבנים יקרות!',
    book: 'ספר 12', key: 'mm_progress_g4b12p1', total: 5,
    topics: ['שברים – חלק מכמות', 'כפל במאונך, חילוק עם שארית וחילוק במאונך', 'מספרים ראשוניים ומספרים פריקים', 'חקר נתונים וניתוח סיכויים', 'חזקות']
  },
  {
    id: 'g4-geo-p1', internal: "כיתה ד' ספר גאומטריה חלק 1", label: "חלק ה'", coll: 'g4', path: 'g4/geo-p1/', icon: 'img/part5.svg',
    title: 'בונים עיר בחלל!', sub: 'שלב אחרי שלב בונים תחנת חלל ענקית – ומעצבים אותה כמו שאתם רוצים!',
    book: 'ספר "גאומטריה לבית הספר היסודי"', series: false, key: 'mm_progress_g4geo1', total: 6,
    topics: ['לוח שנה וחישובי זמן', 'מצולעים', 'מדידת שטח', 'סימטרייה', 'תיבות', 'מדידת נפח']
  },
  {
    id: 'g4-rev-p1', internal: "כיתה ד' חזרה חלק 1", label: "חלק ו'", coll: 'g4', path: 'g4/rev-p1/', icon: 'img/part6.svg',
    title: 'הבית שלי בחלל!', sub: 'נכנסים למודול המגורים, מעצבים אותו – ומתאמנים כמה שרוצים!',
    book: 'חזרה על כל החלקים', review: true, key: 'mm_progress_g4rev1', total: 5,
    topics: ['שברים ומספרים גדולים', 'זוויות, עיגול וחשבון', 'כפל, חילוק וסימני התחלקות', 'ראשוניים, נתונים וחזקות', 'גאומטריה']
  }
];
const APP_NAME = 'מתי מטקה';   // the app's name and mascot (img/mascot.svg, icon img/icon.svg) – shown everywhere
const HUB_TITLE = APP_NAME;
const SERIES = 'שבילים פלוס';
const partInfo = (id) => PARTS.find(p => p.id === id);
const partURL = (id) => ROOT + partInfo(id).path;   // absolute link to another part
// the big "next part" card under the finish message of every part (the last part leads back to the home screen)
function nextPartHTML(id) {
  const i = PARTS.findIndex(p => p.id === id), n = PARTS[i + 1];
  if (!n) return `<a class="next-part last" href="${ROOT}"><img src="${ROOT}img/mascot.svg" alt=""><span><small>סיימתם את כל החלקים! 🏆</small><b>חזרה למסך הבית</b></span><i>🏠</i></a>`;
  return `<a class="next-part" href="${partURL(n.id)}" onclick="track('next_part', { to: '${n.id}' })"><img src="${ROOT}${n.icon}" alt=""><span><small>החלק הבא – ${n.label}</small><b>${n.title}</b></span><i>👈</i></a>`;
}
// progress of any part, read straight from its localStorage key (works from the hub too)
function partProgress(p) {
  let st = {};
  try { st = (JSON.parse(localStorage.getItem(p.key)) || {}).stations || {}; } catch (e) {}
  const vals = Object.values(st);
  const stars = vals.reduce((s, x) => s + ((x.game && x.game.stars) || 0) + ((x.quiz && x.quiz.stars) || 0), 0);
  const done = vals.filter(x => x.game && x.game.stars > 0 && x.quiz && x.quiz.stars > 0).length;
  return { stars, done, started: vals.length > 0 };
}

// ===== analytics: anonymous usage events to Google Tag Manager (GTM-WM9HBQW4). No names or personal data. =====
function track(event, params = {}) {
  try { (window.dataLayer = window.dataLayer || []).push({ event, part: (typeof CFG !== 'undefined' ? CFG.id : 'hub'), ...params }); } catch (e) {}
}

// ===== donations: a gentle line at the bottom of the hub, in the parents board and on each part's finale screen (never in the child's game screens) =====
// Everything stays hidden until DONATE.links has at least one url (Han will send the anonymous Paybox group link).
const DONATE = {
  title: 'בואו נטוס רחוק יותר ביחד 🚀',
  sub: 'כל תרומה שלך מקדמת את לימוד המתמטיקה בישראל.',
  links: [
    { label: 'תרומה ב־Paybox', icon: '💙', url: 'https://links.payboxapp.com/9eLB48cPF8b' }   // Han's anonymous Paybox group
  ]
};
const donateReady = () => DONATE.links.some(l => l.url);
function donateLine(base = ROOT) {
  if (!donateReady()) return '';
  return `<a class="donate-line" href="${base}donate/" onclick="track('donate_open', { from: location.hash || '#/' })">🚀 נהנים מהאפליקציה? ${DONATE.title.replace(' 🚀', '')} – לדף התרומות</a>`;
}

// ===== the mascot introduces himself: tap him anywhere (hub, top bar, welcome, donate) =====
const MASCOT_HELLO = 'שלום, אני מתי וכולם קוראים לי מתי-מטקה';
document.addEventListener('click', (e) => {
  const m = e.target.closest && e.target.closest('img[src$="mascot.svg"]'); if (!m) return;
  e.stopPropagation(); e.preventDefault();            // in the top bar, don't also go back to the map
  document.querySelectorAll('.mascot-bubble').forEach(b => b.remove());
  const r = m.getBoundingClientRect(), b = document.createElement('div');
  b.className = 'mascot-bubble' + (m.dataset.say ? ' long' : ''); b.textContent = m.dataset.say || MASCOT_HELLO;
  document.body.appendChild(b);
  const w = b.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  b.style.left = x + 'px'; b.style.top = (r.bottom + 10) + 'px';
  b.style.setProperty('--tail', (r.left + r.width / 2 - x) + 'px');
  m.classList.remove('mascot-hop'); void m.offsetWidth; m.classList.add('mascot-hop');
  if (typeof Sound !== 'undefined' && Sound.pop) Sound.pop();
  track('mascot_hello');
  const t = m.dataset.say ? 9000 : 3600; setTimeout(() => b.classList.add('out'), t); setTimeout(() => b.remove(), t + 400);
  b.onclick = () => b.remove();
}, true);
addEventListener('hashchange', () => document.querySelectorAll('.mascot-bubble').forEach(b => b.remove()));   // a help bubble never covers the next screen
