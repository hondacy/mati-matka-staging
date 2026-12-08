// ===== כיתה ד' חזרה חלק 1 – the fun corners of the living module, each opens full screen =====
// screen (outside cameras on the child's own station), plants (grow a step every visit), telescope, cat corner,
// space kitchen (cook for N astronauts – multiply the recipe), game console (snake, falling blocks, bricks – costs 🎟️).

function funOverlay(title, body, onClose) {
  document.querySelectorAll('.fun-full').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'fun-full';
  ov.innerHTML = `<div class="fun-head"><b>${title}</b><span class="fun-wallet">⚙️ <i class="fw-g">${HOME().gears}</i> · 🎟️ <i class="fw-t">${HOME().tokens}</i></span><button class="fun-x" aria-label="סגירה">✕</button></div><div class="fun-body">${body}</div>`;
  document.body.appendChild(ov); document.body.classList.add('no-scroll');
  const close = (e) => { if (!ov.isConnected) return; ov.remove(); document.body.classList.remove('no-scroll'); removeEventListener('hashchange', close); if (onClose) onClose(); if (!e || e.type !== 'hashchange') viewMapKeepView(); };
  $('.fun-x', ov).onclick = () => close(); addEventListener('hashchange', close);
  ov.wallet = () => { $('.fw-g', ov).textContent = HOME().gears; $('.fw-t', ov).textContent = HOME().tokens; };
  return ov;
}
function openFun(id) { track('home_fun', { corner: id }); ({ screen: funScreen, plants: funPlants, telescope: funTelescope, cat: funCat, kitchen: funKitchen, console: funConsole })[id](); }

// ---------- 📺 the outside cameras: the station the child built in part 5 ----------
const CAMS = [{ n: 'מצלמה 1 – מבחוץ', yaw: -0.6, pitch: 0.35, dist: 26 }, { n: 'מצלמה 2 – מלמעלה', yaw: 0.3, pitch: 1.35, dist: 24 },
  { n: 'מצלמה 3 – מקרוב', yaw: 1.2, pitch: 0.2, dist: 14 }, { n: 'מצלמה 4 – מלמטה', yaw: 2.6, pitch: -1.1, dist: 24 }, { n: 'מצלמה 5 – מרחוק', yaw: -2.2, pitch: 0.5, dist: 48 }];
function funScreen() {
  const ST5 = part5Station();
  const ov = funOverlay('📺 מסך המצלמות', `<div class="cam-wrap"><canvas class="st3d" aria-label="התחנה מבחוץ"></canvas><div class="cam-label"><i class="rec"></i><span id="camName">${CAMS[0].n}</span></div><div class="cam-static"></div></div>
    <div class="row cam-btns">${CAMS.map((c, i) => `<button class="btn ${i ? 'ghost' : ''}" data-c="${i}">${i + 1}</button>`).join('')}<button class="btn ghost" id="camTour">🔄 סיור</button></div>
    <p class="sub">${ST5.built ? 'זו התחנה שבניתם! גררו כדי לסובב, צבטו כדי להתקרב.' : 'עוד לא חיברתם מודולים לתחנה. בחלק ה׳ (מצב בנייה) אפשר לבנות – והמצלמות יראו את זה כאן!'}</p>`);
  const v = S3.viewer($('canvas', ov), { ...CAMS[0], spin: 0, bg: true, minDist: 8, maxDist: 70 });
  v.setFaces(stationModelFaces(ST5.mods, ST5.done));
  $$('.cam-btns [data-c]', ov).forEach(b => b.onclick = () => {
    const c = CAMS[+b.dataset.c]; $$('.cam-btns .btn', ov).forEach(x => x.classList.toggle('ghost', x !== b));
    const stc = $('.cam-static', ov); stc.classList.remove('on'); void stc.offsetWidth; stc.classList.add('on'); Sound.pop();
    v.spin = 0; v.tween({ yaw: c.yaw, pitch: c.pitch, dist: c.dist }, 700); $('#camName').textContent = c.n;
  });
  $('#camTour', ov).onclick = (e) => { v.spin = v.spin ? 0 : 0.008; v.idle = 0; e.target.classList.toggle('ghost', !v.spin); $('#camName').textContent = v.spin ? 'סיור מסביב לתחנה' : CAMS[0].n; };
}

// ---------- 🪴 the plants: plant a seed, water it, and it grows one step each time you come back ----------
function funPlants() {
  const s = HOME();
  const render = () => {
    const pots = s.pots.map((p, i) => {
      const e = plantEmoji(p), stage = p.stage || 0, ready = p.seed && stage >= 4, ty = p.seed && PLANT_TYPES.find(t => t[0] === p.seed);
      return `<div class="pot-card">
        <div class="pot-plant" style="font-size:${p.seed ? 1.6 + stage * 0.55 : 1.2}rem">${e || ''}${p.grew ? '<i class="grew">✨ גדל!</i>' : ''}</div>
        <svg class="pot" viewBox="0 0 100 70" aria-hidden="true"><path d="M14,8 H86 L76,62 H24 Z" fill="#b5651d" stroke="#2d3454" stroke-width="4"/><rect x="8" y="4" width="84" height="12" rx="5" fill="#d0884a" stroke="#2d3454" stroke-width="4"/>
          <path d="M8,30 H92" stroke="#ffc83c" stroke-width="5" stroke-dasharray="8 6"/></svg>
        <div class="pot-name">${ty ? ty[2] : 'עציץ ריק'}${p.seed ? ` · שלב ${stage + 1}/5` : ''}</div>
        ${!p.seed ? `<div class="seeds">${PLANT_TYPES.map(t => `<button class="seed" data-p="${i}" data-s="${t[0]}" aria-label="${t[2]}">${t[1]}</button>`).join('')}</div><small>זרע = 4 ⚙️</small>`
          : ready ? `<button class="btn green" data-harvest="${i}">🧺 לקטוף (+10 ⚙️)</button>`
          : `<button class="btn ${p.watered ? 'ghost' : ''}" data-water="${i}" ${p.watered ? 'disabled' : ''}>${p.watered ? '💧 הושקה – יגדל בביקור הבא' : '💧 להשקות'}</button>`}
      </div>`; }).join('');
    $('.fun-body', ov).innerHTML = `<p class="sub">בחלל העציצים קשורים למדף ברצועה צהובה – שלא ירחפו! 🌱 משקים, ובכל פעם שחוזרים לבית הצמח גדל עוד שלב.</p>
      <div class="pots">${pots}</div>`;
    $$('.seed', ov).forEach(b => b.onclick = () => {
      if (s.gears < 4) { Sound.bad(); showToast('חסרים ⚙️ לזרע – התאמנו קצת!'); return; }
      s.gears -= 4; s.pots[+b.dataset.p] = { seed: b.dataset.s, stage: 0, watered: false, last: 0 }; save(); Sound.good(); ov.wallet(); render();
    });
    $$('[data-water]', ov).forEach(b => b.onclick = () => { const p = s.pots[+b.dataset.water]; p.watered = true; p.grew = false; save(); Sound.pop(); drops(b); render(); });
    $$('[data-harvest]', ov).forEach(b => b.onclick = () => { s.gears += 10; s.pots[+b.dataset.harvest] = {}; save(); Sound.win(); confetti(40); track('home_harvest', {}); ov.wallet(); render(); });
    s.pots.forEach(p => { p.grew = false; }); save();
  };
  const drops = (b) => { for (let k = 0; k < 6; k++) { const d = document.createElement('i'); d.className = 'drop'; d.textContent = '💧'; d.style.setProperty('--dx', (k - 2.5) * 14 + 'px'); b.parentElement.appendChild(d); setTimeout(() => d.remove(), 900); } };
  const ov = funOverlay('🪴 העציצים', '');
  render();
}

// ---------- 🔭 the telescope: drag the lens over the sky, tap what you see ----------
const SKY_OBJ = [
  { id: 'earth', n: 'כדור הארץ', x: 300, y: 620, fact: 'הבית של כולנו. רוב השטח שלו מכוסה במים – לכן הוא נראה כחול מהחלל.' },
  { id: 'moon', n: 'הירח', x: 760, y: 300, fact: 'הוא רחוק מאיתנו בערך 384,000 ק"מ, ומכדור הארץ רואים תמיד את אותו הצד שלו.' },
  { id: 'sun', n: 'השמש', x: 1450, y: 160, fact: 'השמש היא כוכב! אסור להסתכל עליה בטלסקופ אמיתי – זה מסוכן לעיניים. כאן היא מוצגת עם מסנן.' },
  { id: 'mars', n: 'מאדים', x: 1180, y: 520, fact: '"הכוכב האדום": הצבע בא מחלודה – תחמוצת ברזל – באדמה שלו.' },
  { id: 'saturn', n: 'שבתאי', x: 1650, y: 640, fact: 'הטבעות שלו עשויות מהרבה מאוד גושי קרח וסלעים שמקיפים אותו.' },
  { id: 'comet', n: 'שביט', x: 1000, y: 140, fact: 'הזנב של שביט מופנה תמיד הרחק מהשמש – הרוח של השמש דוחפת אותו.' },
  { id: 'dipper', n: 'העגלה הגדולה', x: 520, y: 150, fact: '7 כוכבים בהירים שנראים כמו עגלה. הם חלק מקבוצת הכוכבים "הדובה הגדולה".' },
  { id: 'galaxy', n: 'גלקסיית אנדרומדה', x: 1780, y: 300, fact: 'הגלקסיה הגדולה הקרובה אלינו. האור שרואים ממנה יצא לדרך לפני יותר משני מיליון שנה!' }
];
function skySVG() {
  let st = ''; for (let i = 0; i < 260; i++) st += `<circle cx="${(i * 197) % 2000}" cy="${(i * 113) % 900}" r="${(i % 4) * 0.5 + 0.6}" fill="#fff" opacity="${0.35 + (i % 5) * 0.12}"/>`;
  const dip = [[440, 120], [480, 140], [520, 150], [560, 170], [600, 165], [610, 210], [560, 215]];
  return `<svg class="sky" viewBox="0 0 2000 900" width="2000" height="900" aria-hidden="true">
    <defs><radialGradient id="tsE" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#7fd0f0"/><stop offset=".8" stop-color="#1f6fb0"/></radialGradient>
      <radialGradient id="tsS" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c4"/><stop offset=".6" stop-color="#ffc83c"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
      <linearGradient id="tsC" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#bfe9ff"/><stop offset="1" stop-color="#bfe9ff" stop-opacity="0"/></linearGradient>
      <radialGradient id="tsG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c4"/><stop offset=".4" stop-color="#d6b6ff" stop-opacity=".7"/><stop offset="1" stop-color="#7c5cd6" stop-opacity="0"/></radialGradient></defs>
    <rect width="2000" height="900" fill="#060918"/>${st}
    <g data-o="earth"><circle cx="300" cy="620" r="150" fill="url(#tsE)"/><path d="M210,560 q40,-40 90,-10 q30,30 -10,60 q-50,10 -80,-50 Z M330,660 q50,-20 80,20 q-20,50 -70,40 Z" fill="#3cb371"/><circle cx="300" cy="620" r="160" fill="none" stroke="#7fe0ff" stroke-width="8" opacity=".4"/></g>
    <g data-o="moon"><circle cx="760" cy="300" r="70" fill="#cfcbc2"/><circle cx="735" cy="280" r="14" fill="#a39e94"/><circle cx="790" cy="320" r="10" fill="#a39e94"/><circle cx="770" cy="270" r="6" fill="#a39e94"/></g>
    <g data-o="sun"><circle cx="1450" cy="160" r="150" fill="url(#tsS)"/><circle cx="1450" cy="160" r="70" fill="#ffd84a" opacity=".85"/></g>
    <g data-o="mars"><circle cx="1180" cy="520" r="45" fill="#d0583a"/><circle cx="1165" cy="505" r="9" fill="#a8402a"/><path d="M1150,485 q30,-10 55,5" stroke="#fff" stroke-width="5" opacity=".6"/></g>
    <g data-o="saturn"><ellipse cx="1650" cy="640" rx="130" ry="30" fill="none" stroke="#e8d3a0" stroke-width="12"/><circle cx="1650" cy="640" r="60" fill="#e0b870"/><path d="M1590,630 h120 M1595,650 h110" stroke="#c99a50" stroke-width="6"/><path d="M1522,640 a130,30 0 0 0 256,0" fill="none" stroke="#e8d3a0" stroke-width="12"/></g>
    <g data-o="comet"><path d="M1000,140 L760,40 L780,120 Z" fill="url(#tsC)" opacity=".8"/><circle cx="1000" cy="140" r="18" fill="#e9fbff"/></g>
    <g data-o="dipper">${dip.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff6c4"/>`).join('')}<path d="M${dip.map(p => p.join(',')).join(' L')} L560,170" fill="none" stroke="#7fd0f0" stroke-width="2" stroke-dasharray="6 6" opacity=".7"/></g>
    <g data-o="galaxy"><ellipse cx="1780" cy="300" rx="110" ry="42" fill="url(#tsG)" transform="rotate(-25 1780 300)"/><circle cx="1780" cy="300" r="10" fill="#fff"/></g>
  </svg>`;
}
function funTelescope() {
  const s = HOME();
  const ov = funOverlay('🔭 הטלסקופ', `<div class="lens" aria-label="עדשת הטלסקופ – גררו כדי להסתכל">${skySVG()}<div class="lens-ring"></div></div>
    <div class="row"><button class="btn ghost" id="zIn">➕ זום</button><button class="btn ghost" id="zOut">➖ זום</button></div>
    <div class="sky-card" id="skyCard">גררו את העדשה ולחצו על משהו בשמיים כדי ללמוד עליו. גלו את כל ${SKY_OBJ.length} כדי לקבל בונוס! (${(s.seen || []).length}/${SKY_OBJ.length})</div>`);
  const lens = $('.lens', ov), sky = $('.sky', ov);
  let ox = -600, oy = -250, z = 1, drag = null, moved = 0;
  const apply = () => { const w = lens.clientWidth, hh = lens.clientHeight; ox = Math.min(0, Math.max(w - 2000 * z, ox)); oy = Math.min(0, Math.max(hh - 900 * z, oy)); sky.style.transform = `translate(${ox}px,${oy}px) scale(${z})`; };
  apply();
  lens.addEventListener('pointerdown', (e) => { lens.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; moved = 0; });
  lens.addEventListener('pointermove', (e) => { if (!drag) return; ox += e.clientX - drag[0]; oy += e.clientY - drag[1]; moved += Math.abs(e.clientX - drag[0]) + Math.abs(e.clientY - drag[1]); drag = [e.clientX, e.clientY]; apply(); });
  lens.addEventListener('pointerup', (e) => {
    drag = null; if (moved > 8) return;
    const r = lens.getBoundingClientRect(), x = (e.clientX - r.left - ox) / z, y = (e.clientY - r.top - oy) / z;
    const o = SKY_OBJ.map(o => ({ o, d: Math.hypot(o.x - x, o.y - y) })).sort((a, b) => a.d - b.d)[0];
    if (o.d > 170) return;
    const seen = s.seen || (s.seen = []); if (!seen.includes(o.o.id)) seen.push(o.o.id);
    let bonus = ''; if (seen.length === SKY_OBJ.length && !s.astro) { s.astro = true; s.gears += 15; bonus = '<br><b>🏅 גיליתם הכל – אסטרונומים! +15 ⚙️</b>'; confetti(80); Sound.win(); ov.wallet(); } else Sound.good();
    save(); $('#skyCard', ov).innerHTML = `<b>${o.o.n}</b> – ${o.o.fact}<br><small>גיליתם ${seen.length}/${SKY_OBJ.length}</small>${bonus}`;
  });
  $('#zIn', ov).onclick = () => { const w = lens.clientWidth / 2, hh = lens.clientHeight / 2; const k = Math.min(2.2, z * 1.3) / z; ox = w - (w - ox) * k; oy = hh - (hh - oy) * k; z *= k; apply(); };
  $('#zOut', ov).onclick = () => { const w = lens.clientWidth / 2, hh = lens.clientHeight / 2; const k = Math.max(0.6, z / 1.3) / z; ox = w - (w - ox) * k; oy = hh - (hh - oy) * k; z *= k; apply(); };
}

// ---------- 🐈 the cat corner: feed, pet, play with a light dot ----------
function funCat() {
  const s = HOME(), c = s.cat || (s.cat = { happy: 40 });
  const ov = funOverlay('🐈 פינת החתולה', `<div class="cat-room" id="catRoom"><div class="cat-big">${CAT_SVG}</div><i class="laser" hidden></i><div class="hearts"></div><div class="cat-say" id="catSay">מיאו! 😺</div></div>
    <div class="happy-bar"><i style="width:${c.happy}%"></i><em>😻 ${c.happy}%</em></div>
    <div class="row"><button class="btn" id="feed">🐟 להאכיל</button><button class="btn" id="laserBtn">🔴 לשחק עם נקודת אור</button><button class="btn ghost" id="pet">✋ ללטף</button></div>
    <p class="sub">בחלל גם האוכל של החתולה בשקית סגורה – שלא ירחף! 🐟</p>`);
  const room = $('#catRoom', ov), cat = $('.cat-big', ov), dot = $('.laser', ov), say = (t) => { $('#catSay', ov).textContent = t; };
  applyAcc('cat', cat);
  const happy = (n) => { c.happy = Math.min(100, c.happy + n); save(); $('.happy-bar i', ov).style.width = c.happy + '%'; $('.happy-bar em', ov).textContent = `😻 ${c.happy}%`; if (c.happy >= 100 && !c.max) { c.max = true; save(); confetti(80); Sound.win(); say('הכי מאושרת בכל התחנה! 💖'); } };
  const hearts = () => { for (let k = 0; k < 5; k++) { const hh = document.createElement('i'); hh.textContent = pick(['💖', '💕', '😻']); hh.style.setProperty('--dx', (k - 2) * 26 + 'px'); $('.hearts', ov).appendChild(hh); setTimeout(() => hh.remove(), 1200); } };
  $('#feed', ov).onclick = () => { const today = new Date().toDateString(); if (c.fed === today && c.feeds >= 3) { say('אני שבעה! מחר עוד 🐟'); return; } c.feeds = c.fed === today ? (c.feeds || 0) + 1 : 1; c.fed = today; cat.classList.remove('eat'); void cat.offsetWidth; cat.classList.add('eat'); Sound.good(); say('ממממ… דג חללי! 🐟'); happy(10); };
  const petIt = () => { cat.classList.remove('purr'); void cat.offsetWidth; cat.classList.add('purr'); hearts(); Sound.pop(); say('גררר… 💕'); happy(3); };
  $('#pet', ov).onclick = petIt; cat.onclick = petIt;
  let laser = false;
  $('#laserBtn', ov).onclick = (e) => { laser = !laser; dot.hidden = !laser; room.classList.toggle('laser-on', laser); e.target.textContent = laser ? '✋ להפסיק לשחק' : '🔴 לשחק עם נקודת אור'; say(laser ? 'גררו את האצבע – ואני אתפוס! 👀' : 'עוד פעם? 😸'); };
  room.addEventListener('pointermove', (e) => {
    if (!laser) return; const r = room.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    dot.style.left = x + 'px'; dot.style.top = y + 'px';
    const cr = cat.getBoundingClientRect(), cx = cr.left - r.left + cr.width / 2, cy = cr.top - r.top + cr.height / 2;
    $$('.ceyes ellipse:nth-child(n+3)', cat).forEach(el => el.setAttribute('transform', `translate(${Math.max(-3, Math.min(3, (x - cx) / 40))},${Math.max(-3, Math.min(3, (y - cy) / 40))})`));
    cat.style.transform = `translateX(${Math.max(-60, Math.min(60, (x - cx) * 0.25))}px)`;
    if (Math.hypot(x - cx, y - cy) < 60 && !cat.classList.contains('pounce')) { cat.classList.add('pounce'); Sound.pop(); happy(2); say('תפסתי! 😼'); setTimeout(() => cat.classList.remove('pounce'), 600); }
  });
}

// ---------- 🍳 the space kitchen: catch floating ingredients for N astronauts ----------
const RECIPES = [
  { id: 'pancake', e: '🥞', n: 'פנקייק', need: [['🥚', 'ביצים', 2], ['🥛', 'שקיות חלב', 1]] },
  { id: 'pizza', e: '🍕', n: 'פיצה', need: [['🍅', 'עגבניות', 1], ['🧀', 'גבינות', 2]] },
  { id: 'salad', e: '🥗', n: 'סלט', need: [['🥒', 'מלפפונים', 2], ['🍅', 'עגבניות', 1]] },
  { id: 'shake', e: '🥤', n: 'שייק', need: [['🍓', 'תותים', 3], ['🍌', 'בננות', 1]] }
];
const EXTRA_FOOD = ['🥕', '🍞', '🍇', '🥦'];
function funKitchen() {
  const s = HOME();
  const ov = funOverlay('🍳 המטבח החללי', '');
  const menu = () => {
    $('.fun-body', ov).innerHTML = `<p class="sub">בחלל הכל מרחף – גם המצרכים! בוחרים מה לבשל, ותופסים בדיוק כמה שצריך.</p>
      <div class="recipes">${RECIPES.map(r => `<button class="cat-item" data-r="${r.id}"><span class="ce">${r.e}</span><b>${r.n}</b></button>`).join('')}</div>`;
    $$('[data-r]', ov).forEach(b => b.onclick = () => cook(RECIPES.find(r => r.id === b.dataset.r)));
  };
  let anim = 0;
  const cook = (R) => {
    const n = rnd(2, 4), got = {}, want = Object.fromEntries(R.need.map(([e, , k]) => [e, k * n]));
    $('.fun-body', ov).innerHTML = `<div class="recipe-card"><b>${R.e} ${R.n} ל־${n} אסטרונאוטים</b><br>לכל אסטרונאוט: ${R.need.map(([e, w, k]) => `${k} ${e}`).join(' ו־')}<br><small>כמה צריך מכל מצרך? תפסו בדיוק את הכמות!</small></div>
      <div class="float-box" id="fbox"></div>
      <div class="pouch">${R.need.map(([e]) => `<span>${e} <b data-c="${e}">0</b></span>`).join('')}<button class="btn ghost" id="undo">↩️ להחזיר</button></div>
      <div class="row"><button class="btn orange" id="heat">🔥 לחמם ולהגיש</button><button class="btn ghost" id="back">⬅ תפריט</button></div><div class="feedback" id="kfb"></div>`;
    const box = $('#fbox', ov), items = [];
    const kinds = [...R.need.map(x => x[0]), ...shuffle(EXTRA_FOOD).slice(0, 2)];
    for (let i = 0; i < 12; i++) {
      const e = kinds[i % kinds.length], el = document.createElement('button'); el.className = 'food'; el.textContent = e; box.appendChild(el);
      const it = { el, e, x: Math.random() * 80 + 5, y: Math.random() * 70 + 10, vx: (Math.random() - .5) * 0.25, vy: (Math.random() - .5) * 0.25, r: Math.random() * 360 };
      items.push(it);
      el.onclick = () => {
        if (!(e in want)) { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); Sound.bad(); $('#kfb', ov).className = 'feedback bad'; $('#kfb', ov).textContent = `${e} לא נמצא במתכון!`; return; }
        got[e] = (got[e] || 0) + 1; Sound.pop(); $(`[data-c="${e}"]`, ov).textContent = got[e];
        it.x = Math.random() * 80 + 5; it.y = Math.random() * 70 + 10; el.classList.remove('caught'); void el.offsetWidth; el.classList.add('caught');
      };
    }
    $('#undo', ov).onclick = () => { R.need.forEach(([e]) => { got[e] = 0; $(`[data-c="${e}"]`, ov).textContent = 0; }); };
    $('#back', ov).onclick = () => { cancelAnimationFrame(anim); menu(); };
    $('#heat', ov).onclick = () => {
      const bad = R.need.find(([e]) => (got[e] || 0) !== want[e]), fb = $('#kfb', ov);
      if (bad) { Sound.bad(); fb.className = 'feedback bad'; const [e, w, k] = bad; fb.innerHTML = (got[e] || 0) > want[e] ? `יש יותר מדי ${e}. רמז: ${n} אסטרונאוטים × ${k}` : `חסרים ${e}. רמז: <span class="ltr">${n} × ${k} = ?</span>`; return; }
      cancelAnimationFrame(anim); Sound.win(); confetti(60); s.gears += 3; s.dishes = (s.dishes || 0) + 1; save(); ov.wallet(); track('home_cook', { dish: R.id, n });
      $('.fun-body', ov).innerHTML = `<div class="dish">${R.e.repeat(n)}</div><h2>${R.n} ל־${n} אסטרונאוטים – מוכן! 😋</h2><p class="sub">+3 ⚙️ · בישלתם כבר ${s.dishes} מנות</p><div class="row"><button class="btn green" id="again">🍳 לבשל עוד</button></div>`;
      $('#again', ov).onclick = menu;
    };
    const step = () => { if (!box.isConnected) return; items.forEach(it => { it.x += it.vx; it.y += it.vy; it.r += 0.6; if (it.x < 2 || it.x > 88) it.vx *= -1; if (it.y < 2 || it.y > 85) it.vy *= -1; it.el.style.left = it.x + '%'; it.el.style.top = it.y + '%'; it.el.style.transform = `rotate(${it.r}deg)`; }); anim = requestAnimationFrame(step); };
    step();
  };
  menu();
}

// ---------- 🎮 the game console: each game costs one 🎟️ (earned by finishing a practice game or check) ----------
const CONSOLE_GAMES = [{ id: 'snake', e: '🐍', n: 'הנחש' }, { id: 'blocks', e: '🧱', n: 'קוביות נופלות' }, { id: 'bricks', e: '🏓', n: 'שובר הלבנים' }];
function funConsole() {
  const s = HOME();
  const ov = funOverlay('🎮 קונסולת המשחקים', '');
  let game = null;
  const menu = () => {
    if (game) { game.stop(); game = null; }
    $('.fun-body', ov).innerHTML = `<p class="sub">כל משחק עולה 🎟️ אחד. מקבלים 🎟️ על כל אימון או בדיקה שמסיימים!</p>
      <div class="recipes">${CONSOLE_GAMES.map(g => `<button class="cat-item" data-g="${g.id}"><span class="ce">${g.e}</span><b>${g.n}</b><small>שיא: ${(s.hi || {})[g.id] || 0}</small></button>`).join('')}</div>
      ${s.tokens ? '' : '<p class="feedback bad">אין כרטיסים 🎟️ – סיימו אימון כדי לקבל!</p>'}`;
    $$('[data-g]', ov).forEach(b => b.onclick = () => {
      if (s.tokens < 1) { Sound.bad(); showToast('אין 🎟️. סיימו אימון או בדיקה – ותקבלו כרטיס!'); return; }
      s.tokens--; save(); ov.wallet(); play(b.dataset.g);
    });
  };
  const play = (id) => {
    $('.fun-body', ov).innerHTML = `<div class="gc-top"><b id="gcScore">0</b> נקודות · שיא ${(s.hi || {})[id] || 0}</div>
      <canvas class="gc" width="300" height="${id === 'blocks' ? 480 : 360}"></canvas>
      <div class="gc-pad pad-${id}" dir="ltr">${id === 'blocks' ? '<button data-k="L" aria-label="שמאלה">⬅️</button><button data-k="U" aria-label="לסובב">🔄</button><button data-k="D" aria-label="למטה">⬇️</button><button data-k="X" aria-label="להפיל">⏬</button><button data-k="R" aria-label="ימינה">➡️</button>'
        : id === 'snake' ? '<button data-k="L" aria-label="שמאלה">⬅️</button><button data-k="U" aria-label="למעלה">⬆️</button><button data-k="D" aria-label="למטה">⬇️</button><button data-k="R" aria-label="ימינה">➡️</button>' : '<button data-k="L" aria-label="שמאלה">⬅️</button><button data-k="R" aria-label="ימינה">➡️</button>'}</div>
      <div class="row"><button class="btn ghost" id="gcBack">⬅ לתפריט</button></div>`;
    const cv = $('.gc', ov), score = (n) => { $('#gcScore', ov).textContent = n; };
    const over = (n) => {
      if (!s.hi) s.hi = {}; const rec = n > (s.hi[id] || 0); if (rec) s.hi[id] = n; save(); track('home_console', { game: id, score: n });
      if (rec && n > 0) { confetti(60); Sound.win(); } else Sound.bad();
      const c = cv.getContext('2d'); c.fillStyle = 'rgba(6,9,24,.75)'; c.fillRect(0, 0, cv.width, cv.height);
      c.fillStyle = '#fff'; c.font = 'bold 26px Rubik, sans-serif'; c.textAlign = 'center'; c.fillText(rec && n ? 'שיא חדש! 🏆' : 'המשחק נגמר', cv.width / 2, cv.height / 2 - 10);
      c.font = '20px Rubik, sans-serif'; c.fillText(`${n} נקודות`, cv.width / 2, cv.height / 2 + 24);
    };
    game = ({ snake: snakeGame, blocks: blocksGame, bricks: bricksGame })[id](cv, score, over);
    const press = (k) => game && game.key(k);
    $$('.gc-pad button', ov).forEach(b => b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(b.dataset.k); }));
    let sw = null;   // swipes on the screen
    cv.addEventListener('pointerdown', (e) => { sw = [e.clientX, e.clientY]; if (game.point) game.point(e, cv); });
    cv.addEventListener('pointermove', (e) => { if (game.point && e.buttons) game.point(e, cv); });
    cv.addEventListener('pointerup', (e) => { if (!sw) return; const dx = e.clientX - sw[0], dy = e.clientY - sw[1]; sw = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { if (id === 'blocks') press('U'); return; } press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
    $('#gcBack', ov).onclick = menu;
  };
  const keyHandler = (e) => { const k = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', ' ': 'X' }[e.key]; if (k && game) { e.preventDefault(); game.key(k); } };
  addEventListener('keydown', keyHandler);
  const obs = new MutationObserver(() => { if (!ov.isConnected) { if (game) game.stop(); removeEventListener('keydown', keyHandler); obs.disconnect(); } });
  obs.observe(document.body, { childList: true });
  menu();
}
// each game: (canvas, onScore, onOver) -> { key(k), stop(), point? }
function snakeGame(cv, onScore, onOver) {
  const c = cv.getContext('2d'), N = 15, S = cv.width / N, rows = Math.floor(cv.height / S);
  let snake = [[7, 8], [6, 8], [5, 8]], dir = [1, 0], next = [1, 0], food = null, pts = 0, alive = true, tick = 0, timer;
  const place = () => { do food = [rnd(0, N - 1), rnd(0, rows - 1)]; while (snake.some(p => p[0] === food[0] && p[1] === food[1])); };
  place();
  const draw = () => {
    c.fillStyle = '#0b1236'; c.fillRect(0, 0, cv.width, cv.height);
    c.font = `${S * 0.9}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🍎', food[0] * S + S / 2, food[1] * S + S / 2 + 1);
    snake.forEach((p, i) => { c.fillStyle = i ? '#3cb371' : '#8ff0b0'; c.beginPath(); c.roundRect(p[0] * S + 1, p[1] * S + 1, S - 2, S - 2, 5); c.fill(); });
  };
  const step = () => {
    if (!alive) return;
    dir = next; const h = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
    if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= rows || snake.some(p => p[0] === h[0] && p[1] === h[1])) { alive = false; clearInterval(timer); draw(); onOver(pts); return; }
    snake.unshift(h);
    if (h[0] === food[0] && h[1] === food[1]) { pts++; onScore(pts); Sound.pop(); place(); if (pts % 4 === 0) { clearInterval(timer); timer = setInterval(step, Math.max(70, 160 - pts * 4)); } } else snake.pop();
    draw(); tick++;
  };
  timer = setInterval(step, 160); draw();
  return { key(k) { const d = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[k]; if (d && (d[0] !== -dir[0] || d[1] !== -dir[1])) next = d; }, stop() { alive = false; clearInterval(timer); } };
}
function blocksGame(cv, onScore, onOver) {
  const c = cv.getContext('2d'), W = 10, H = 16, S = cv.width / W;
  const SH = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]];
  const COL = ['#22a6b3', '#ffc83c', '#7c5cd6', '#ff8a3d', '#3a6fc4', '#3cb371', '#f05478'];
  const grid = Array.from({ length: H }, () => Array(W).fill(null));
  let cur, pts = 0, alive = true, timer, speed = 600;
  const fits = (cells, ox, oy) => cells.every(([x, y]) => { const X = x + ox, Y = y + oy; return X >= 0 && X < W && Y < H && (Y < 0 || !grid[Y][X]); });
  const spawn = () => { const k = rnd(0, 6); cur = { cells: SH[k].map(p => [...p]), col: COL[k], x: 3, y: -1 }; if (!fits(cur.cells, cur.x, cur.y + 1)) { alive = false; clearInterval(timer); draw(); onOver(pts); } };
  const lock = () => {
    cur.cells.forEach(([x, y]) => { if (y + cur.y >= 0) grid[y + cur.y][x + cur.x] = cur.col; });
    let lines = 0; for (let r = H - 1; r >= 0; r--) if (grid[r].every(Boolean)) { grid.splice(r, 1); grid.unshift(Array(W).fill(null)); lines++; r++; }
    if (lines) { pts += [0, 1, 3, 5, 8][lines]; onScore(pts); Sound.good(); if (speed > 200) { speed -= 30; clearInterval(timer); timer = setInterval(fall, speed); } }
    spawn();
  };
  const fall = () => { if (!alive) return; if (fits(cur.cells, cur.x, cur.y + 1)) cur.y++; else lock(); draw(); };
  const draw = () => {
    c.fillStyle = '#0b1236'; c.fillRect(0, 0, cv.width, cv.height);
    const cell = (x, y, col) => { c.fillStyle = col; c.fillRect(x * S + 1, y * S + 1, S - 2, S - 2); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x * S + 1, y * S + 1, S - 2, 4); };
    grid.forEach((row, y) => row.forEach((col, x) => col && cell(x, y, col)));
    if (cur) cur.cells.forEach(([x, y]) => y + cur.y >= 0 && cell(x + cur.x, y + cur.y, cur.col));
  };
  spawn(); timer = setInterval(fall, speed); draw();
  return {
    key(k) {
      if (!alive) return;
      if (k === 'L' && fits(cur.cells, cur.x - 1, cur.y)) cur.x--;
      if (k === 'R' && fits(cur.cells, cur.x + 1, cur.y)) cur.x++;
      if (k === 'D') fall();
      if (k === 'X') { while (fits(cur.cells, cur.x, cur.y + 1)) cur.y++; lock(); }
      if (k === 'U') { const mx = Math.max(...cur.cells.map(p => p[0])), rot = cur.cells.map(([x, y]) => [y, mx - x]); if (fits(rot, cur.x, cur.y)) cur.cells = rot; }
      draw();
    }, stop() { alive = false; clearInterval(timer); } };
}
function bricksGame(cv, onScore, onOver) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  let px = W / 2, ball = { x: W / 2, y: H - 60, vx: 2.4, vy: -3.2 }, lives = 3, pts = 0, alive = true, raf = 0, keys = 0;
  const cols = 7, bw = W / cols, bricks = [];
  for (let r = 0; r < 5; r++) for (let k = 0; k < cols; k++) bricks.push({ x: k * bw, y: 30 + r * 20, on: true, col: ['#f05478', '#ff8a3d', '#ffc83c', '#3cb371', '#22a6b3'][r] });
  const step = () => {
    if (!alive) return;
    px = Math.max(35, Math.min(W - 35, px + keys * 6));
    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.x < 6 || ball.x > W - 6) ball.vx *= -1; if (ball.y < 6) ball.vy *= -1;
    if (ball.y > H - 26 && ball.y < H - 14 && Math.abs(ball.x - px) < 38 && ball.vy > 0) { ball.vy *= -1; ball.vx += (ball.x - px) / 18; Sound.pop(); }
    for (const b of bricks) if (b.on && ball.x > b.x && ball.x < b.x + bw && ball.y > b.y && ball.y < b.y + 18) { b.on = false; ball.vy *= -1; pts++; onScore(pts); break; }
    if (bricks.every(b => !b.on)) { bricks.forEach(b => b.on = true); ball.vy *= 1.1; Sound.win(); }
    if (ball.y > H) { lives--; if (lives <= 0) { alive = false; draw(); onOver(pts); return; } ball = { x: px, y: H - 60, vx: 2.4, vy: -3.2 }; Sound.bad(); }
    draw(); raf = requestAnimationFrame(step);
  };
  const draw = () => {
    c.fillStyle = '#0b1236'; c.fillRect(0, 0, W, H);
    bricks.forEach(b => { if (b.on) { c.fillStyle = b.col; c.fillRect(b.x + 2, b.y, bw - 4, 16); } });
    c.fillStyle = '#e9eef7'; c.fillRect(px - 35, H - 20, 70, 8);
    c.fillStyle = '#ffe58a'; c.beginPath(); c.arc(ball.x, ball.y, 6, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = '14px sans-serif'; c.textAlign = 'left'; c.fillText('❤️'.repeat(lives), 6, 16);
  };
  raf = requestAnimationFrame(step);
  return { key(k) { keys = k === 'L' ? -1 : k === 'R' ? 1 : 0; setTimeout(() => { keys = 0; }, 160); },
    point(e, cvs) { const r = cvs.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * W; },
    stop() { alive = false; cancelAnimationFrame(raf); } };
}
