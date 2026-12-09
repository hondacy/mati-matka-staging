// ===== Test drawer – ONLY on the staging site (loaded by env.js when the "🧪 גרסת בדיקה" badge is tapped) =====
// Jump to any screen, round or question; set the child's state; ready-made states; save/load; show the answer;
// a live log of analytics events. On staging every storage key is separate ("stg:"), so nothing here touches the
// child's real progress. Never loaded on the production site.
(() => {
  if (window.DEVTOOLS) { DEVTOOLS.toggle(); return; }
  const isPart = typeof CFG !== 'undefined' && typeof STATIONS !== 'undefined';
  const log = [];
  // keep a log of analytics events (track() is a global function – wrap it)
  if (typeof track === 'function') { const orig = track; window.track = function (ev, p) { log.unshift(`${new Date().toLocaleTimeString('he-IL')} ${ev} ${JSON.stringify(p || {})}`); log.length = Math.min(log.length, 40); if (DEVTOOLS.tab === 'log') render(); return orig.apply(this, arguments); }; }
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const go = (hash) => { location.hash = hash; };
  const reloadSame = () => location.reload();
  const css = `
  .dv-panel{position:fixed;inset:auto 0 0 0;max-height:78vh;z-index:10001;background:#141a3a;color:#fff;border-top:4px solid #ffc83c;border-radius:18px 18px 0 0;
    font:14px/1.45 Rubik,system-ui,sans-serif;direction:rtl;display:flex;flex-direction:column;box-shadow:0 -10px 30px rgba(0,0,0,.5)}
  .dv-panel[hidden]{display:none}
  .dv-top{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid #2d3454}
  .dv-top b{flex:1}
  .dv-tabs{display:flex;gap:4px;padding:6px 8px;overflow-x:auto}
  .dv-tabs button,.dv-b{border:2px solid #3a4470;background:#202857;color:#fff;border-radius:10px;padding:5px 9px;font:inherit;cursor:pointer;white-space:nowrap}
  .dv-tabs button.on{background:#ffc83c;color:#2d3454;border-color:#ffc83c;font-weight:800}
  .dv-b.y{background:#ffc83c;color:#2d3454;border-color:#ffc83c;font-weight:700} .dv-b.r{background:#f05478;border-color:#f05478}
  .dv-body{overflow-y:auto;padding:8px 10px 16px}
  .dv-row{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:5px 0}
  .dv-h{font-weight:800;color:#ffe58a;margin:10px 0 2px}
  .dv-st{background:#1b2250;border-radius:12px;padding:6px 8px;margin:6px 0}
  .dv-body input,.dv-body textarea{font:inherit;border-radius:8px;border:2px solid #3a4470;background:#0b1030;color:#fff;padding:3px 6px}
  .dv-body input[type=number]{width:70px}
  .dv-body textarea{width:100%;height:90px;direction:ltr}
  .dv-log{direction:ltr;text-align:left;font:12px/1.4 ui-monospace,monospace;white-space:pre-wrap;word-break:break-all}
  .dv-small{opacity:.75;font-size:12px}
  .dv-hl{outline:5px solid #3cb371 !important;outline-offset:2px;box-shadow:0 0 18px #3cb371 !important}`;
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
  const panel = document.createElement('div'); panel.className = 'dv-panel';
  document.body.appendChild(panel);
  const TABS = [['nav', '🧭 ניווט'], ['state', '🎛️ מצב'], ['presets', '💾 מצבים'], ['answer', '✅ תשובה'], ['log', '📜 יומן']];
  window.DEVTOOLS = { tab: 'nav', toggle() { panel.hidden = !panel.hidden; if (!panel.hidden) render(); } };

  // ---------- progress helpers for the current part ----------
  const markStation = (st, stars) => { const p = sp(st.id); p.video = true; p.game.stars = stars; p.game.plays = Math.max(1, p.game.plays || 0); p.quiz.stars = stars; p.quiz.best = 8; p.quiz.total = 8; p.quiz.attempts = Math.max(1, p.quiz.attempts || 0); };
  const clearStation = (st) => { const p = sp(st.id); p.video = false; p.game.stars = 0; p.quiz.stars = 0; p.game.plays = 0; p.quiz.attempts = 0; };
  const rawKeys = () => { const out = []; for (let i = 0; i < localStorage.length; i++) out.push(localStorage.key(i)); return out; };   // key() is not wrapped: these are the real (prefixed) keys
  const PFX = (typeof ENV !== 'undefined' && ENV.staging) ? 'stg:' : '';
  const myKeys = () => rawKeys().filter(k => k.startsWith(PFX + 'mm_'));

  // ---------- tabs ----------
  function navTab() {
    let h = `<div class="dv-h">חלקים</div><div class="dv-row">${(typeof PARTS !== 'undefined' ? PARTS : []).map(p => `<a class="dv-b" href="${partURL(p.id)}">${p.label} ${esc(p.title)}</a>`).join('')}<a class="dv-b" href="${typeof ROOT !== 'undefined' ? ROOT : '/'}">🏠 מסך הבית</a></div>`;
    if (!isPart) return h + '<p class="dv-small">בתוך חלק יש כאן ניווט לכל משימה, סבב ושאלה.</p>';
    h += `<div class="dv-h">המסכים של החלק</div><div class="dv-row">
      <button class="dv-b" data-go="#/">🗺️ המפה</button><button class="dv-b" data-go="#/parents">👪 לוח ההורים</button><button class="dv-b" data-act="finale">🏁 מסך הסיום</button>
      ${Object.keys(CFG.routes || {}).map(k => `<button class="dv-b" data-go="#/${k}${k === 'room' ? '/0' : ''}">#/${k}</button>`).join('')}
      ${typeof openFun === 'function' ? ['screen', 'plants', 'telescope', 'cat', 'kitchen', 'console'].map(f => `<button class="dv-b" data-fun="${f}">🎪 ${f}</button>`).join('') : ''}
      ${typeof playIntro === 'function' ? '<button class="dv-b" data-act="intro">🎬 אנימציית הכניסה</button>' : ''}</div>
      <div class="dv-row"><label><input type="checkbox" id="dvOpen" ${window.DEV_OPEN ? 'checked' : ''}> לפתוח את כל המשימות (בלי לשנות התקדמות)</label></div>`;
    h += STATIONS.map((st, i) => {
      const nR = st.game ? (st.game.make ? 10 : st.game.rounds.length) : 0, nQ = st.quiz ? st.quiz.count : 0;
      return `<div class="dv-st"><b>${i + 1}. ${st.emoji || ''} ${esc(st.mission)}</b> <span class="dv-small">${esc(st.id)} · ${esc(st.title)}</span>
        <div class="dv-row"><button class="dv-b" data-go="#/s/${st.id}">משימה</button>${st.video ? `<button class="dv-b" data-go="#/s/${st.id}/video">🎬 סרטון</button>` : ''}
        ${nR ? `<span>🎮 סבב</span>${Array.from({ length: nR }, (_, k) => `<button class="dv-b" data-go="#/s/${st.id}/game/${k}">${k + 1}</button>`).join('')}` : ''}</div>
        ${nQ ? `<div class="dv-row"><span>❓ שאלה</span>${Array.from({ length: nQ }, (_, k) => `<button class="dv-b" data-go="#/s/${st.id}/quiz/${k}">${k + 1}</button>`).join('')}</div>` : ''}</div>`;
    }).join('');
    return h;
  }
  function stateTab() {
    if (!isPart) return `<div class="dv-row"><button class="dv-b" data-act="welcome">🔁 להציג שוב את הודעת הפתיחה</button></div>`;
    let h = `<div class="dv-h">התקדמות בחלק הזה</div><div class="dv-row">
      <button class="dv-b y" data-act="allDone">✅ לסיים את כל המשימות (3⭐)</button><button class="dv-b" data-act="allOne">⭐ כולן בכוכב אחד</button>
      <button class="dv-b r" data-act="resetPart">🗑️ לאפס את החלק</button></div>
      <div class="dv-row">לסיים עד משימה <input type="number" id="dvUpTo" min="0" max="${STATIONS.length}" value="1"> <button class="dv-b" data-act="upTo">החל</button></div>`;
    const P5 = P.station, P6 = P.home;
    const nums = [];
    if (P5) nums.push(['⚙️ חלקי בנייה', 'station.gears', P5.gears]);
    if (P6) nums.push(['⚙️ חלקי בנייה', 'home.gears', P6.gears], ['🎟️ כרטיסים', 'home.tokens', P6.tokens]);
    if (typeof GEM_TYPES !== 'undefined') nums.push(['💎 אבני חן מכל סוג', 'gemsEach', P.gems ? Math.min(...GEM_TYPES.map(g => P.gems[g.id] || 0)) : 0]);
    if (typeof MOON_SITES !== 'undefined') nums.push(['🌑 אבני ירח (מקומות)', 'rocks', (P.rocks || []).length]);
    if (nums.length) h += `<div class="dv-h">מטבעות ואוצרות</div>` + nums.map(([l, k, v]) => `<div class="dv-row">${l} <input type="number" data-num="${k}" value="${v || 0}"></div>`).join('') + `<div class="dv-row"><button class="dv-b y" data-act="setNums">שמור</button></div>`;
    if (P6) h += `<div class="dv-h">עציצים</div><div class="dv-row"><button class="dv-b" data-act="grow">🌱 כל העציצים: לשתול, להשקות ולגדל שלב</button><button class="dv-b" data-act="visit">⏭️ "ביקור הבא" (גדילה)</button></div>`;
    h += `<div class="dv-h">סקינים ואביזרים</div><div class="dv-row"><button class="dv-b" data-act="skins">🎨 לפתוח את כל הסקינים בחלק</button><button class="dv-b" data-act="acc">🎀 לפתוח את כל האביזרים</button><button class="dv-b" data-act="jokes">😂 לאפס בדיחות</button></div>
      <div class="dv-row"><button class="dv-b" data-act="welcome">🔁 להציג שוב את הודעת הפתיחה ופס ההתקנה</button></div>`;
    return h;
  }
  function presetsTab() {
    return `<div class="dv-h">מצבים מוכנים (כל האפליקציה, רק באתר הבדיקה)</div><div class="dv-row">
      <button class="dv-b r" data-act="fresh">👶 ילד חדש (למחוק הכל)</button>
      ${isPart ? '<button class="dv-b" data-act="half">🧒 באמצע החלק הזה</button><button class="dv-b y" data-act="allDone">🏆 סיים את החלק הזה</button>' : ''}</div>
      <div class="dv-h">שמירה וטעינה</div>
      <div class="dv-row"><button class="dv-b" data-act="export">📤 להעתיק את המצב</button><button class="dv-b" data-act="import">📥 לטעון מצב מהתיבה</button></div>
      <textarea id="dvJson" placeholder="המצב כ־JSON"></textarea>
      <p class="dv-small">${myKeys().length} מפתחות שמורים. הגרסה: ${esc(typeof BUILD !== 'undefined' ? BUILD : '?')} · מסך ${innerWidth}×${innerHeight}</p>`;
  }
  function answerTab() {
    const c = window.curRound;
    if (!isPart || !c || !location.hash.includes('/' + c.kind)) return '<p class="dv-small">פתחו משחק או חידון – ואז כאן אפשר לראות את התשובה ולדלג.</p>';
    let ans = '';
    if (c.kind === 'quiz') { const k = c.q.options.findIndex(o => o.correct); ans = `תשובה ${k + 1}: ${c.q.options[k].html}`; }
    else {
      const R = c.R, opts = R._q ? R._q.options : R._opts;
      if (opts) { const k = opts.findIndex(o => o.correct); ans = `תשובה ${k + 1}: ${opts[k].html ?? opts[k].label ?? ''}`; }
      else ans = `<span class="dv-log">${esc(JSON.stringify(R, (k, v) => typeof v === 'function' ? '[fn]' : k.startsWith('_') ? undefined : v))}</span>`;
    }
    return `<div class="dv-h">${c.kind === 'game' ? 'סבב' : 'שאלה'} ${c.i + 1} מתוך ${c.n} · ${c.kind === 'game' ? c.R.type : ''}</div>
      <div class="dv-st">${ans}</div>
      <div class="dv-row"><button class="dv-b y" data-act="hl">🟩 להדגיש את התשובה במסך</button>
        ${c.i + 1 < c.n ? `<button class="dv-b" data-go="#/s/${c.st}/${c.kind}/${c.i + 1}">⏭️ ל${c.kind === 'game' ? 'סבב' : 'שאלה'} הבא${c.kind === 'game' ? '' : 'ה'}</button>` : ''}
        <button class="dv-b" data-act="refresh">🔄 רענון</button></div>`;
  }
  const logTab = () => `<div class="dv-row"><button class="dv-b" data-act="clearLog">ניקוי</button><span class="dv-small">באתר הבדיקה האירועים לא נשלחים ל־Google – רק נרשמים כאן</span></div><div class="dv-log">${log.map(esc).join('\n') || '(עוד אין אירועים)'}</div>`;

  function render() {
    const body = { nav: navTab, state: stateTab, presets: presetsTab, answer: answerTab, log: logTab }[DEVTOOLS.tab]();
    panel.innerHTML = `<div class="dv-top"><b>🧪 מגירת בדיקה</b><button class="dv-b" data-act="close">✕</button></div>
      <div class="dv-tabs">${TABS.map(([k, l]) => `<button data-tab="${k}" class="${DEVTOOLS.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div><div class="dv-body">${body}</div>`;
    panel.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { DEVTOOLS.tab = b.dataset.tab; render(); });
    panel.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { go(b.dataset.go); setTimeout(render, 300); });
    panel.querySelectorAll('[data-fun]').forEach(b => b.onclick = () => { if (location.hash !== '#/') go('#/'); setTimeout(() => openFun(b.dataset.fun), 400); panel.hidden = true; });
    panel.querySelectorAll('[data-act]').forEach(b => b.onclick = () => act(b.dataset.act));
    const op = panel.querySelector('#dvOpen'); if (op) op.onchange = () => { window.DEV_OPEN = op.checked; try { sessionStorage.setItem('mm_dev_open', op.checked ? '1' : ''); } catch (e) {} if (location.hash === '#/' || !location.hash) viewMap(); };
  }
  function act(a) {
    const toast = (t) => (typeof showToast === 'function' ? showToast(t) : alert(t));
    switch (a) {
      case 'close': panel.hidden = true; return;
      case 'refresh': return render();
      case 'clearLog': log.length = 0; return render();
      case 'finale': return finale(8, 8, 3);
      case 'intro': panel.hidden = true; return playIntro(true);
      case 'allDone': STATIONS.forEach(st => markStation(st, 3)); save(); toast('כל המשימות סומנו כגמורות'); go('#/'); viewMap(); return render();
      case 'allOne': STATIONS.forEach(st => markStation(st, 1)); save(); go('#/'); viewMap(); return render();
      case 'half': STATIONS.forEach((st, i) => (i < Math.ceil(STATIONS.length / 2) ? markStation(st, 2) : clearStation(st))); save(); go('#/'); viewMap(); return render();
      case 'upTo': { const n = +panel.querySelector('#dvUpTo').value; STATIONS.forEach((st, i) => (i < n ? markStation(st, 3) : clearStation(st))); save(); go('#/'); viewMap(); return render(); }
      case 'resetPart': if (confirm('לאפס את ההתקדמות בחלק הזה (רק באתר הבדיקה)?')) { localStorage.removeItem(CFG.key); reloadSame(); } return;
      case 'setNums': panel.querySelectorAll('[data-num]').forEach(inp => { const v = +inp.value, k = inp.dataset.num;
          if (k === 'station.gears') P.station.gears = v; if (k === 'home.gears') P.home.gears = v; if (k === 'home.tokens') P.home.tokens = v;
          if (k === 'gemsEach') P.gems = Object.fromEntries(GEM_TYPES.map(g => [g.id, v]));
          if (k === 'rocks') P.rocks = MOON_SITES.map(m => m.id).slice(0, v); });
        save(); toast('נשמר'); if (location.hash === '#/' || !location.hash) viewMap(); return;
      case 'grow': P.home.pots.forEach((p, i) => { if (!p.seed) Object.assign(p, { seed: PLANT_TYPES[i % PLANT_TYPES.length][0], stage: 0 }); p.stage = Math.min(4, (p.stage || 0) + 1); p.watered = false; p.grew = true; }); save(); toast('העציצים גדלו שלב'); viewMap(); return;
      case 'visit': P.home.pots.forEach(p => { if (p.seed) { p.watered = true; p.last = 0; } }); P.home.grewChecked = false; save(); growPlants(); toast('"ביקור הבא" – מה שהושקה גדל'); viewMap(); return;
      case 'skins': Object.keys(GROUP_COMBO).forEach(g => { const s = skinState(g); s.unlocked = groupSkins(g).length; saveSkinState(g, s); }); toast('כל הסקינים נפתחו'); reloadSame(); return;
      case 'acc': Object.keys(ACCESSORIES).forEach(c => { const s = accState(c); s.unlocked = ACCESSORIES[c].length; if (s.cur < 0) s.cur = 0; saveAccState(c, s); }); toast('כל האביזרים נפתחו'); reloadSame(); return;
      case 'jokes': P.jokes = []; save(); toast('הבדיחות אופסו'); return;
      case 'welcome': ['mm_welcome_seen', 'mm_install_dismissed'].forEach(k => localStorage.removeItem(k)); reloadSame(); return;
      case 'fresh': if (confirm('למחוק את כל המצב של אתר הבדיקה?')) { myKeys().forEach(k => Storage.prototype.removeItem.call(localStorage, k.slice(PFX.length))); reloadSame(); } return;
      case 'export': { const o = {}; myKeys().forEach(k => { o[k.slice(PFX.length)] = localStorage.getItem(k.slice(PFX.length)); }); const t = JSON.stringify(o); panel.querySelector('#dvJson').value = t; try { navigator.clipboard.writeText(t); toast('המצב הועתק'); } catch (e) {} return; }
      case 'import': try { const o = JSON.parse(panel.querySelector('#dvJson').value); Object.entries(o).forEach(([k, v]) => { if (k.startsWith('mm_')) localStorage.setItem(k, v); }); reloadSame(); } catch (e) { toast('JSON לא תקין'); } return;
      case 'hl': { const c = window.curRound; let k = -1; if (c.kind === 'quiz') k = c.q.options.findIndex(o => o.correct); else { const opts = c.R._q ? c.R._q.options : c.R._opts; if (opts) k = opts.findIndex(o => o.correct); }
        const btn = k >= 0 && document.querySelectorAll('.opt')[k]; if (btn) { btn.classList.add('dv-hl'); panel.hidden = true; } else toast('בסבב הזה אין אפשרויות לבחירה – התשובה כתובה במגירה'); return; }
    }
  }
  addEventListener('hashchange', () => { if (!panel.hidden && DEVTOOLS.tab === 'answer') setTimeout(render, 300); });
  render();
})();
