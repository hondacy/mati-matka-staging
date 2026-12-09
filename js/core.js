// ===== Shared game engine (used by every part): progress, mission screens, games, quizzes, parents area, router =====
// Part-specific code (home screen, characters, finale) lives in partN.js and is configured by CFG (see data file).
const app = document.getElementById('app');
const KEY = CFG.key;

// ---------- progress ----------
// after an answer, scroll so the bottom of the element (feedback / Next button) is on screen – long questions push it below the fold
function showBelow(el) {
  if (!el) return;
  requestAnimationFrame(() => { const r = el.getBoundingClientRect(), d = r.bottom - (innerHeight - 20); if (d > 0) window.scrollBy({ top: d, behavior: 'smooth' }); });
}
function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { stations: {} }; } catch (e) { return { stations: {} }; }
}
let P = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} updateStars(); }
function sp(id) {
  if (!P.stations[id]) P.stations[id] = { video: false, game: { stars: 0, plays: 0 }, quiz: { stars: 0, best: 0, attempts: 0, total: 0 }, mistakes: [], seconds: 0, last: null };
  return P.stations[id];
}
function totalStars() { return Object.values(P.stations).reduce((s, x) => s + (x.game?.stars || 0) + (x.quiz?.stars || 0), 0); }
function updateStars() { document.getElementById('starCount').textContent = '⭐ ' + totalStars(); }
function hasContent(st) { return !!(st.video || st.game || st.quiz); }
function complete(st) { const p = sp(st.id); return (!st.game || p.game.stars > 0) && (!st.quiz || p.quiz.stars > 0); }
function unlocked(i) { return CFG.allOpen || window.DEV_OPEN || i === 0 || (hasContent(STATIONS[i]) && complete(STATIONS[i - 1])); }
function starsHTML(n, max = 3) { let s = ''; for (let i = 0; i < max; i++) s += i < n ? '⭐' : '<span class="off">⭐</span>'; return s; }

// time on task
let activeStation = null;
setInterval(() => {
  if (activeStation && document.visibilityState === 'visible') { sp(activeStation).seconds += 5; save(); }
}, 5000);

// ---------- helpers ----------
const h = (html) => { app.innerHTML = html; window.scrollTo(0, 0); };
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
function confetti(n = 80) {
  const box = document.getElementById('confetti');
  const cols = ['#ff8a3d', '#22a6b3', '#7c5cd6', '#f05478', '#ffc83c', '#3cb371'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = cols[i % cols.length];
    c.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
    c.style.animationDelay = Math.random() * 0.4 + 's';
    box.appendChild(c);
    setTimeout(() => c.remove(), 4000);
  }
}
function stickHTML({ parts, filled = 0, color, readonly = false, small = false, plain = CFG.plainBars }) {
  const col = color || COLORS[parts] || '#ff8a3d';
  let segs = '';
  for (let i = 0; i < parts; i++) {
    const on = i < filled;
    segs += readonly
      ? `<div class="seg" style="background:${on ? col : '#fff'}"></div>`
      : `<button class="seg" data-i="${i}" data-on="${on ? 1 : 0}" aria-label="חלק ${i + 1}" style="background:${on ? col : '#fff'}"></button>`;
  }
  if (plain) return `<div class="barwrap ${small ? 'small' : ''}"><div class="stick ${readonly ? 'readonly' : ''}" data-color="${col}">${segs}</div></div>`;
  return `<div class="rocket ${small ? 'small' : ''}"><div class="tail"></div>` +
    `<div class="stick ${readonly ? 'readonly' : ''}" data-color="${col}">${segs}</div><div class="nose"></div></div>`;
}
function bindStick(el) {
  const col = el.dataset.color;
  $$('.seg', el).forEach(b => b.addEventListener('click', () => {
    const on = b.dataset.on !== '1';
    b.dataset.on = on ? '1' : '0';
    b.style.background = on ? col : '#fff';
    on ? Sound.pop() : Sound.unpop();
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  }));
}
const countOn = (el) => $$('.seg', el).filter(b => b.dataset.on === '1').length;

// ---------- screens ----------
// the mascot explains the mission / the game: tap him (the text is in data-say; parts.js shows the bubble)
function helpMascot(text) {
  if (!text) return '';
  const esc = String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return `<div class="help-row"><img class="help-mascot" src="${typeof ROOT !== 'undefined' ? ROOT : '../../'}img/mascot.svg" data-say="${esc}" alt="מתי – לחצו להסבר"><span>לחצו על מתי – הוא יסביר מה עושים כאן 👈</span></div>`;
}

function viewStation(id) {
  const st = STATIONS.find(s => s.id === id); if (!st) return go('#/');
  activeStation = id;
  const p = sp(id); p.last = Date.now(); save();
  const steps = [];
  if (st.video) steps.push({ key: 'video', title: `תדריך ${CFG.unit} (סרטון)`, meta: st.video.title, done: p.video, color: '#7c5cd6' });
  if (st.game) steps.push({ key: 'game', title: st.game.title, meta: p.game.stars ? starsHTML(p.game.stars) : (st.game.sub || ''), done: p.game.stars > 0, color: '#ff8a3d' });
  if (st.quiz) steps.push({ key: 'quiz', title: st.quiz.title, meta: p.quiz.stars ? starsHTML(p.quiz.stars) : `${st.quiz.count} שאלות`, done: p.quiz.stars > 0, color: '#22a6b3' });
  h(`<h1>${CFG.unit} ${STATIONS.indexOf(st) + 1}: ${st.mission}</h1><p class="sub">${st.title}<br>${st.intro || ''}</p>
    ${helpMascot(st.help)}
    <div class="steps">${steps.map((s, i) => `
      <button class="step ${s.done ? 'done' : ''}" data-go="#/s/${id}/${s.key}">
        <div class="num" style="background:${s.color}"><span>${i + 1}</span></div>
        <div><div class="title">${s.title}</div><div class="meta">${s.meta}</div></div>
      </button>`).join('')}
    </div>`);
}

function viewVideo(id) {
  const st = STATIONS.find(s => s.id === id); const p = sp(id); activeStation = id;
  h(`<h2>🎬 ${st.video.title}</h2>
    <div class="video-wrap"><video id="vid" src="${st.video.src}" poster="${st.video.poster || ''}" controls playsinline preload="metadata"></video></div>
    <div class="row">
      <button class="btn green" id="next" ${p.video ? '' : 'disabled'}>לעבודה! ▶</button>
    </div>
    <p class="sub" id="hint" style="margin-top:12px">${p.video ? '' : 'צפו בתדריך עד הסוף כדי להתחיל לבנות'}</p>`);
  const v = $('#vid');
  const done = () => {
    if (!p.video) { p.video = true; save(); Sound.good(); }
    $('#next').disabled = false; $('#hint').textContent = 'קיבלתם את התדריך – אפשר להתחיל לבנות!';
  };
  v.addEventListener('ended', done);
  v.addEventListener('timeupdate', () => { if (v.duration && v.currentTime / v.duration > 0.9) done(); });
  $('#next').onclick = () => go(`#/s/${id}/${st.game ? 'game' : 'quiz'}`);
}

function viewGame(id, start = 0) {   // start: open at this round (#/s/<id>/game/<n>, used by the test drawer)
  const st = STATIONS.find(s => s.id === id); activeStation = id;
  const rounds = window.curRounds = st.game.make ? st.game.make() : st.game.rounds;   // make(): a fresh set of rounds each play (review part); curRounds: for the tests
  let r = Math.max(0, Math.min(rounds.length - 1, start | 0)), mistakes = 0, roundMistakes = 0, locked = false;

  function render() {
    const R = rounds[r], G = GAME_TYPES[R.type];
    window.curRound = { kind: 'game', st: id, R, i: r, n: rounds.length };   // for the test drawer (devtools.js)
    roundMistakes = 0; locked = false;
    const MINE = CFG.mine;   // optional per-part game wrapper (part 4: dig for the gem, then strike the right answer to mine it)
    h(`<h2>🔧 ${st.game.title}</h2>${r === 0 ? helpMascot(st.game.help) : ''}
      ${MINE ? MINE.top(r, rounds.length) : `<div class="progress"><div style="width:${(r / rounds.length) * 100}%"></div></div>`}
      <div class="card ${MINE ? 'mine-card' : ''}" id="card" ${MINE ? 'hidden' : ''}>${MINE ? MINE.rockHTML(r) : ''}${G.html(R)}
        <div class="feedback" id="fb"></div>
        ${G.choice || G.selfDriven ? '' : '<div class="row"><button class="btn orange" id="check">בדיקה ✓</button></div>'}
      </div>`);
    const card = $('#card');
    if (G.bind) G.bind(card, R, { check: (k, btn) => check(R, k, btn) });
    if (G.choice) $$('.opt', card).forEach(b => b.onclick = () => check(R, +b.dataset.k, b));
    else if ($('#check')) $('#check').onclick = () => check(R);
    if (MINE) MINE.dig($('#mine'), r, () => { card.hidden = false; showBelow(card); });
  }

  function check(R, k, btn) {
    if (locked) return;
    const G = GAME_TYPES[R.type], card = $('#card'), fb = $('#fb');
    const res = G.check(card, R, roundMistakes, k);
    if (res.partial) { fb.className = 'feedback good'; fb.textContent = res.hint; showBelow(card); return; }   // a multi-step round moved to its next step
    if (res.ok) {
      locked = true;
      Sound.good();
      if (btn) btn.classList.add('correct');
      fb.className = 'feedback good';
      fb.innerHTML = pick(['נכון! 🎉', 'מצוין! ⭐', 'כל הכבוד! 👏', 'בדיוק! 🙌']) + (res.msg ? `<div class="fb-msg">${res.msg}</div>` : '');
      $$('button', card).forEach(b => b.disabled = true);
      showBelow(fb);
      if (CFG.reward) CFG.reward('round', roundMistakes, fb);
      const extra = CFG.mine ? CFG.mine.win(card, roundMistakes, r) : 0;
      setTimeout(() => { r++; r < rounds.length ? render() : finish(); }, (res.msg ? 2200 : 1500) + extra);
    } else {
      Sound.bad(); mistakes++; roundMistakes++;
      if (btn) { btn.classList.add('wrong'); btn.disabled = true; }
      fb.className = 'feedback bad'; fb.textContent = res.hint;
      card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
      if (CFG.mine) CFG.mine.miss(card, roundMistakes);
      showBelow(fb);
    }
  }

  function finish() {
    const stars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
    const p = sp(id); p.game.plays++; p.game.stars = Math.max(p.game.stars, stars); save();
    track('game_complete', { station: id, stars, mistakes });
    if (CFG.reward) CFG.reward('game', stars);
    Sound.win(); confetti();
    h(`<h1>${st.game.done || 'השלב הושלם!'} 🔧</h1>
      <div class="result-stars">${starsHTML(stars)}</div>
      <p class="sub">${mistakes === 0 ? 'בלי אף טעות – אלופים!' : `${mistakes} טעויות בדרך – וזה בסדר, ככה לומדים`}</p>
      <div class="row">
        <button class="btn green" data-go="#/s/${id}/quiz">ל${st.quiz.title} ▶</button>
        <button class="btn ghost" id="again">שוב 🔁</button>
      </div>`);
    $('#again').onclick = () => viewGame(id);
  }
  render();
}

function viewQuiz(id, start = 0) {   // start: open at this question (#/s/<id>/quiz/<n>)
  const st = STATIONS.find(s => s.id === id); activeStation = id;
  const gens = [];
  while (gens.length < st.quiz.count) gens.push(...shuffle(st.quiz.generators));
  const qs = gens.slice(0, st.quiz.count).map(g => g());
  let i = Math.max(0, Math.min(qs.length - 1, start | 0)), score = 0;
  const wrongList = [];

  function render() {
    const q = qs[i];
    window.curRound = { kind: 'quiz', st: id, q, i, n: qs.length };
    const vis = (q.visual || []).map(v => stickHTML({ ...v, readonly: true, small: true }) + (v.label ? `<div class="stick-label">${v.label}</div>` : '')).join('');
    h(`<h2>❓ ${st.quiz.title}</h2>
      <div class="progress"><div style="width:${(i / qs.length) * 100}%"></div></div>
      <div class="card">
        <div class="sub" style="margin:0">שאלה ${i + 1} מתוך ${qs.length}</div>
        <div class="prompt">${q.prompt}</div>
        ${vis ? `<div class="q-visual">${vis}</div>` : ''}${q.extra || ''}
        <div class="options">${q.options.map((o, k) => `<button class="opt" data-k="${k}">${o.html}</button>`).join('')}</div>
        <div class="feedback" id="fb"></div>
        <div class="row" id="nextRow" style="display:none"><button class="btn" id="next">${i + 1 < qs.length ? 'הבא ◀' : 'לתוצאות 🏁'}</button></div>
      </div>`);
    $$('.opt').forEach(b => b.onclick = () => answer(q, +b.dataset.k));
  }

  function answer(q, k) {
    const btns = $$('.opt'); btns.forEach(b => b.disabled = true);
    const right = q.options.findIndex(o => o.correct);
    btns[right].classList.add('correct');
    const fb = $('#fb');
    if (k === right) { score++; Sound.good(); fb.className = 'feedback good'; fb.textContent = pick(['נכון! 🎉', 'יפה מאוד! ⭐', 'צדקתם! 👏']); }
    else {
      btns[k].classList.add('wrong'); Sound.bad();
      fb.className = 'feedback bad'; fb.textContent = 'לא נורא – התשובה הנכונה מסומנת בירוק';
      const tmp = document.createElement('div'); tmp.innerHTML = q.prompt;
      tmp.querySelectorAll('.mixed').forEach(m => { const s = m.querySelectorAll('span span'); m.textContent = ` ${m.querySelector('.whole').textContent} ו־${s[0].textContent}/${s[1].textContent} `; });
      tmp.querySelectorAll('.frac').forEach(f => { const s = f.querySelectorAll('span'); f.textContent = ` ${s[0].textContent}/${s[1].textContent} `; });
      wrongList.push(tmp.textContent.replace(/\s+/g, ' ').trim());
    }
    $('#nextRow').style.display = '';
    $('#next').onclick = () => { i++; i < qs.length ? render() : finish(); };
    showBelow($('#nextRow'));   // long questions: bring the feedback and the Next button into view
  }

  function finish() {
    const n = qs.length;
    const stars = score === n ? 3 : score >= n * 0.75 ? 2 : score >= n * 0.5 ? 1 : 0;
    const p = sp(id);
    p.quiz.attempts++; p.quiz.total = n; p.quiz.best = Math.max(p.quiz.best, score); p.quiz.stars = Math.max(p.quiz.stars, stars);
    p.mistakes = [...wrongList.map(t => ({ t, at: Date.now() })), ...p.mistakes].slice(0, 15);
    save();
    track('quiz_complete', { station: id, score, total: n, stars });
    if (CFG.reward) CFG.reward('quiz', stars);
    if (stars > 0) { Sound.win(); confetti(stars * 40); }
    const doneNow = complete(st);
    const allDone = STATIONS.every(x => hasContent(x) && complete(x));
    if (stars > 0 && allDone && st === STATIONS[STATIONS.length - 1]) { track('part_complete', { stars: totalStars() }); return finale(score, n, stars); }
    h(`<h1>${stars === 0 ? 'כמעט! ננסה שוב?' : doneNow ? CFG.doneTitle : 'כל הכבוד!'}</h1>
      ${stars > 0 && doneNow ? CFG.quizDoneHTML(st) : ''}
      <div class="result-stars">${starsHTML(stars)}</div>
      <p class="sub" style="font-size:1.3rem">${score} תשובות נכונות מתוך ${n}</p>
      <div class="row">
        <button class="btn green" data-go="#/">${CFG.homeLabel}</button>
        <button class="btn ghost" id="again">בדיקה חדשה 🔁</button>
      </div>`);
    $('#again').onclick = () => viewQuiz(id);
  }
  render();
}

function viewParents() {
  activeStation = null;
  const a = rnd(6, 9), b = rnd(6, 9);
  h(`<h1>לוח ההורים</h1><div class="card center">
      <p>כדי להיכנס, פתרו: <b class="ltr">${a} × ${b}</b></p>
      <input class="gate" id="gate" inputmode="numeric" autocomplete="off">
      <div class="row"><button class="btn" id="enter">כניסה</button></div></div>`);
  $('#enter').onclick = () => { if (+$('#gate').value === a * b) parentsReport(); else { $('#gate').value = ''; Sound.bad(); } };
}
function fmtTime(s) { const m = Math.round(s / 60); return m < 1 ? 'פחות מדקה' : `${m} דק׳`; }
function parentsReport() {
  const rows = STATIONS.filter(hasContent).map(st => {
    const p = sp(st.id);
    return `<tr><td><b>${st.title}</b></td>
      <td>${p.video ? '✅' : '—'}</td>
      <td>${p.game.stars ? '⭐'.repeat(p.game.stars) : '—'}</td>
      <td>${p.quiz.attempts ? `<span class="ltr">${p.quiz.best}/${p.quiz.total}</span> (${p.quiz.attempts} ניסיונות)` : '—'}</td>
      <td>${fmtTime(p.seconds)}</td></tr>`;
  }).join('');
  const mistakes = STATIONS.filter(hasContent).flatMap(st => sp(st.id).mistakes.slice(0, 8).map(m => `<li>${m.t}</li>`)).join('');
  h(`<h1>לוח ההורים</h1>
    <div class="card"><table class="table">
      <tr><th>תחנה</th><th>סרטון</th><th>משחק</th><th>חידון (שיא)</th><th>זמן</th></tr>${rows}</table></div>
    <h2 style="margin-top:22px">שאלות אחרונות שהיו קשות</h2>
    <div class="card">${mistakes ? `<ul>${mistakes}</ul>` : '<p class="center">עדיין אין טעויות רשומות</p>'}</div>
    <div class="row"><button class="btn ghost" data-go="#/">חזרה</button><button class="btn" style="background:var(--pink)" id="reset">איפוס התקדמות</button></div>
    <p class="sub" style="margin-top:16px">ההתקדמות נשמרת רק במכשיר הזה ובדפדפן הזה.</p>
    ${typeof FEEDBACK_URL !== 'undefined' ? `<a class="feedback-link" href="${FEEDBACK_URL}">✉️ שליחת משוב על האפליקציה (פיילוט)</a>` : ''}
    ${donateLine()}`);
  $('#reset').onclick = () => { if (confirm('למחוק את כל ההתקדמות?')) { P = { stations: {} }; save(); go('#/'); } };
}

// ---------- router ----------
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
function route() {
  const parts = (location.hash || '#/').slice(2).split('/').filter(Boolean);
  track('screen_view', { page_path: location.pathname + (location.hash || '#/'), screen: parts.join('/') || 'map' });
  if (parts[0] === 's' && parts[1]) {
    const st = STATIONS.find(s => s.id === parts[1]);
    const idx = STATIONS.indexOf(st);
    if (!st || !hasContent(st) || !unlocked(idx)) return viewMap();
    if (parts[2] === 'video' && st.video) return viewVideo(st.id);
    if (parts[2] === 'game' && st.game) return viewGame(st.id, +parts[3] || 0);
    if (parts[2] === 'quiz' && st.quiz) return viewQuiz(st.id, +parts[3] || 0);
    return viewStation(st.id);
  }
  if (parts[0] === 'parents') return viewParents();
  if (CFG.routes && CFG.routes[parts[0]]) return CFG.routes[parts[0]](parts.slice(1));   // extra screens of a part (e.g. the moon tour)
  viewMap();
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-go]');
  if (t && !t.disabled) { e.preventDefault(); go(t.dataset.go); }
});
document.getElementById('homeBtn').onclick = () => { location.href = ROOT; };   // 🏠 always goes to the hub (all parts)
const brandEl = document.querySelector('.topbar .brand');
if (brandEl) { brandEl.setAttribute('role', 'button'); brandEl.style.cursor = 'pointer'; brandEl.title = 'למפת החלק'; brandEl.onclick = () => go('#/'); }
window.addEventListener('hashchange', route);
updateStars();
if (CFG.ready) CFG.ready.then(route, route); else route();   // ready: a part that loads content first (the review part fetches the earlier parts)
