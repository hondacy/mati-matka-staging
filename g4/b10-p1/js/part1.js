// ===== כיתה ד' ספר 10 חלק 1 – "בונים את טיל החץ!" : home screen, mole, birds, finale =====
// rocket picture: parts light up as missions are completed
function rocketSVG(done, big = false) {
  const on = (p, c) => done.includes(p) ? `fill="${c}" stroke="#2d3454"` : `fill="#ece3d3" stroke="#c9bda8" stroke-dasharray="5 4"`;
  return `<svg class="rocket-svg ${big ? 'big' : ''}" viewBox="0 0 120 260" role="img" aria-label="טיל החץ">
    <path d="M42 214 Q60 258 78 214 Z" ${on('flame', '#ffc83c')} stroke-width="3"/>
    <path d="M30 128 L30 192 L8 216 L8 160 Z" ${on('fins', '#7c5cd6')} stroke-width="4" stroke-linejoin="round"/>
    <path d="M90 128 L90 192 L112 216 L112 160 Z" ${on('fins', '#7c5cd6')} stroke-width="4" stroke-linejoin="round"/>
    <rect x="36" y="182" width="48" height="32" rx="6" ${on('engine', '#22a6b3')} stroke-width="4"/>
    <rect x="30" y="70" width="60" height="114" rx="8" ${on('body', '#ff8a3d')} stroke-width="4"/>
    ${done.includes('body') ? '<circle cx="60" cy="110" r="13" fill="#fff" stroke="#2d3454" stroke-width="4"/>' : ''}
    <path d="M60 8 L92 72 L28 72 Z" ${on('nose', '#f05478')} stroke-width="4" stroke-linejoin="round"/>
  </svg>`;
}


function viewMap() {
  activeStation = null;
  const doneParts = STATIONS.filter(st => hasContent(st) && complete(st)).map(st => st.part);
  let reached = 0;
  STATIONS.forEach((st, i) => { if (hasContent(st) && unlocked(i)) reached = i; });
  const markers = STATIONS.map((st, i) => {
    const [x, y] = STATION_POS[i];
    const ok = unlocked(i) && hasContent(st);
    const done = hasContent(st) && complete(st);
    const p = sp(st.id);
    const stars = (p.game.stars || 0) + (p.quiz.stars || 0);
    const state = done ? 'done' : ok ? 'current' : 'locked';
    const building = !hasContent(st) && (i === 0 || complete(STATIONS[i - 1]));
    const status = building ? '🚧 בבנייה – בקרוב!' : !hasContent(st) ? 'בקרוב' : !ok ? '🔒 נעול' : done ? `הותקן! ${stars} ⭐` : stars ? `בעבודה… ${stars} ⭐` : 'לחצו להתחיל';
    return `<button class="mk ${state} tag-${STATION_TAG[i]}" style="left:${x / SCENE_W * 100}%;top:${y / SCENE_H * 100}%"
        ${ok ? `data-go="#/s/${st.id}"` : 'disabled'} aria-label="משימה ${i + 1}: ${st.mission}">
      <span class="dot" style="--c:${st.color}">${done ? '✓' : ok ? st.emoji : building ? '🚧' : '🔒'}</span>
      <span class="tag"><b>משימה ${i + 1}</b><span>${st.mission}</span><small>${st.title} · ${status}</small></span>
    </button>`;
  }).join('');
  h(`<div class="map-head">
      <h1>${partInfo(CFG.id).title}</h1>
      <p class="sub">${partInfo(CFG.id).sub}<br><b>${doneParts.length} מתוך ${STATIONS.length}</b> חלקים כבר הותקנו בטיל שעל כן השיגור.</p>
    </div>
    <div class="scene">${sceneSVG(doneParts, doneParts.length, reached)}${markers}${birdsHTML()}${moleHTML()}</div>
    <div class="row"><button class="btn ghost" id="muteBtn">${Sound.muted ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'}</button>
      ${skinButtonHTML('birds')}
      <a class="btn" href="${partURL('g4-b10-p2')}">להמשך: מנווטים למטרה! 🎯</a></div>
    <button class="parents-link" data-go="#/parents">לוח ההורים</button>`);
  $('#muteBtn').onclick = (e) => { const m = Sound.toggleMute(); e.target.textContent = m ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'; };
  bindMole(); bindBirds();
  const cur = $('.mk.current') || $$('.mk.done').pop();
  if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 150);
}

// ---------- the joke-telling mole ----------
const pct = (x, y) => `left:${x / SCENE_W * 100}%;top:${y / SCENE_H * 100}%`;
function moleHTML() {
  return `<button class="mole" style="${pct(...MOLE_POS)}" aria-label="החפרפרת – לחצו לבדיחה">
      <svg viewBox="0 0 120 100" aria-hidden="true">
        <g class="paw pl"><ellipse cx="22" cy="80" rx="14" ry="9" fill="#f4b6c2" stroke="#2d3454" stroke-width="3"/></g>
        <g class="paw pr"><ellipse cx="98" cy="80" rx="14" ry="9" fill="#f4b6c2" stroke="#2d3454" stroke-width="3"/></g>
        <ellipse cx="60" cy="62" rx="40" ry="34" fill="#6d4c3d" stroke="#2d3454" stroke-width="4"/>
        <ellipse cx="60" cy="72" rx="24" ry="18" fill="#8d6a58"/>
        <path d="M22,36 Q60,0 98,36 Z" fill="#ffc83c" stroke="#2d3454" stroke-width="4" stroke-linejoin="round"/>
        <rect x="18" y="33" width="84" height="9" rx="4" fill="#ffc83c" stroke="#2d3454" stroke-width="4"/>
        <circle cx="60" cy="20" r="5" fill="#f05478" stroke="#2d3454" stroke-width="2"/>
        <g class="eyes"><circle cx="46" cy="54" r="5" fill="#2d3454"/><circle cx="74" cy="54" r="5" fill="#2d3454"/>
          <circle cx="47.5" cy="52.5" r="1.6" fill="#fff"/><circle cx="75.5" cy="52.5" r="1.6" fill="#fff"/></g>
        <ellipse cx="60" cy="66" rx="9" ry="7" fill="#f05478" stroke="#2d3454" stroke-width="3"/>
        <path class="smile" d="M50,76 Q60,84 70,76" fill="none" stroke="#2d3454" stroke-width="3" stroke-linecap="round"/>
        <circle cx="38" cy="68" r="5" fill="#f4b6c2" opacity=".7"/><circle cx="82" cy="68" r="5" fill="#f4b6c2" opacity=".7"/>
        <g class="acc"></g>
      </svg>
      <span class="dirt d1"></span><span class="dirt d2"></span><span class="dirt d3"></span>
    </button>
    <div class="mole-hint" style="${pct(MOLE_POS[0] + 70, MOLE_POS[1] - 4)}">לחצו עליי! 😄</div>
    <div class="mole-bubble" hidden><div class="mb-setup"></div><div class="mb-punch"></div></div>`;
}
function availableJokes() {
  const out = [];
  STATIONS.forEach((st, i) => { if (hasContent(st) && unlocked(i) && JOKES[st.id]) JOKES[st.id].forEach((j, k) => out.push({ id: `${st.id}:${k}`, j })); });
  return out;
}
function bindMole() {
  const mole = $('.mole'), bubble = $('.mole-bubble'); if (!mole) return;
  if (!P.jokes) P.jokes = [];
  if (P.jokes.length) $('.mole-hint').hidden = true;
  let timer = null;
  const say = (setup, punch, cls = '') => {
    clearTimeout(timer);
    bubble.hidden = false; bubble.className = 'mole-bubble ' + cls;
    $('.mb-setup', bubble).textContent = setup;
    const pEl = $('.mb-punch', bubble); pEl.textContent = ''; pEl.classList.remove('show');
    if (punch) timer = setTimeout(() => { pEl.textContent = punch; pEl.classList.add('show'); Sound.good(); mole.classList.add('laugh'); setTimeout(() => mole.classList.remove('laugh'), 1200); }, 2300);
  };
  applyAcc('mole', mole);
  mole.onclick = () => {
    $('.mole-hint').hidden = true;
    if (accTap('mole', mole, 'החפרפרת', 'קיבלה')) return;
    mole.classList.remove('pop'); void mole.offsetWidth; mole.classList.add('pop');
    Sound.pop();
    const avail = availableJokes();
    const next = avail.find(x => !P.jokes.includes(x.id));
    if (next) {
      P.jokes.push(next.id); save();
      say(next.j[0], next.j[1]);
      accHint('mole', P.jokes.length, 'החפרפרת');
    } else if (avail.length < Object.values(JOKES).flat().length) {
      say('שמעתם את כל הבדיחות שלי בינתיים! 🤭', 'יש לי עוד המון – תעברו לשלב הבא ואספר לכם עוד! 🚀', 'more');
    } else {
      P.jokes = []; save();
      say('וואו, שמעתם את כל 50 הבדיחות שלי! 🏆', 'לחצו שוב – ואתחיל מההתחלה 😄', 'more');
    }
  };
  bubble.onclick = () => { bubble.hidden = true; clearTimeout(timer); };
}

// ---------- birds that get dizzy ----------
function birdsHTML() {
  const cols = ['#3a6fc4', '#f05478', '#ffc83c'];
  return BIRD_POS.map(([x, y], i) => `<button class="bird ${i === 1 ? 'flyer' : ''}" style="${pct(x, y)}" data-i="${i}" aria-label="ציפור">
      <span class="bird-body"><svg viewBox="0 0 60 44" aria-hidden="true">
        <ellipse class="skin" cx="28" cy="26" rx="20" ry="14" fill="${cols[i]}" stroke="#2d3454" stroke-width="3"/>
        <circle class="skin" cx="44" cy="16" r="10" fill="${cols[i]}" stroke="#2d3454" stroke-width="3"/>
        <path d="M53,15 L60,18 L53,21 Z" fill="#ff8a3d" stroke="#2d3454" stroke-width="2" stroke-linejoin="round"/>
        <circle class="beye" cx="46" cy="13" r="2.6" fill="#2d3454"/>
        <path class="xeye" d="M43,10 l6,6 M49,10 l-6,6" stroke="#2d3454" stroke-width="2.4"/>
        <path class="skin2" d="M8,22 L0,16 L2,28 Z" fill="${cols[i]}" stroke="#2d3454" stroke-width="2.5" stroke-linejoin="round"/>
        <path class="bwing" d="M18,22 Q28,4 38,22 Z" fill="#fff" fill-opacity=".85" stroke="#2d3454" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M24,39 v4 M32,39 v4" stroke="#ff8a3d" stroke-width="2.5" stroke-linecap="round"/>
      </svg></span>
      <span class="stars-ring">⭐💫⭐</span>
    </button>`).join('');
}
function bindBirds() {
  applySkin('birds', $$('.bird'), skinState('birds').cur);
  bindSkinButton('birds', () => $$('.bird'), 'ציפורים');
  $$('.bird').forEach(b => {
    b.onclick = async () => {
      if (b.dataset.busy) return; b.dataset.busy = '1';
      const body = $('.bird-body', b), scene = $('.scene');
      const i = +b.dataset.i, fall = (GROUND_Y - BIRD_POS[i][1]) / SCENE_H * scene.clientHeight;
      Sound.bad(); b.classList.add('hit');
      creatureActivated('birds', $$('.bird'), $$('.bird.hit').length === 3, 'ציפורים', b);
      await body.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-14px) rotate(540deg)', offset: .35 },
        { transform: `translateY(${fall}px) rotate(1260deg)` }], { duration: 1500, easing: 'ease-in', fill: 'forwards' }).finished;
      Sound.unpop(); b.style.setProperty('--fy', `${fall - 12}px`); b.classList.add('ko');
      await body.animate([{ transform: `translateY(${fall}px) rotate(1260deg)` }, { transform: `translateY(${fall - 6}px) rotate(1265deg)` }, { transform: `translateY(${fall}px) rotate(1260deg)` }],
        { duration: 3000, easing: 'ease-in-out', fill: 'forwards' }).finished;
      b.classList.remove('ko');
      await body.animate([0, -18, 18, -14, 14, -8, 8, 0].map(d => ({ transform: `translateY(${fall}px) rotate(${1260 + d}deg)` })), { duration: 600, fill: 'forwards' }).finished;
      Sound.good();
      await body.animate([{ transform: `translateY(${fall}px) rotate(1260deg)` }, { transform: `translateY(${fall * 0.4}px) rotate(1260deg)`, offset: .5 },
        { transform: 'translateY(0) rotate(1440deg)' }], { duration: 1000, easing: 'ease-out', fill: 'forwards' }).finished;
      body.getAnimations().forEach(an => an.cancel());
      b.classList.remove('hit'); delete b.dataset.busy;
    };
  });
}

function finale(score, n, stars) {
  Sound.win(); setTimeout(() => Sound.win(), 700); confetti(200);
  h(`<div class="finale">
      <div class="finale-burst"></div>
      <h1>יירוט מושלם! 💥</h1>
      <p class="sub" style="font-size:1.25rem">טיל החץ נבנה, שוגר ויירט את המטרה מחוץ לאטמוספירה.<br>השלמתם את כל 5 המשימות!</p>
      <div class="result-stars">${starsHTML(stars)}</div>
      <p class="sub">${score} תשובות נכונות מתוך ${n} בבדיקה האחרונה · סה״כ ${totalStars()} ⭐</p>
      <div class="row"><button class="btn green" data-go="#/">לצפות ביירוט במפה 🚀</button><a class="btn" href="${partURL('g4-b10-p2')}">להמשך: מנווטים למטרה! 🎯</a></div>
      ${donateLine()}
    </div>`);
}

