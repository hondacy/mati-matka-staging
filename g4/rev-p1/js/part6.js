// ===== כיתה ד' חזרה חלק 1 – "הבית שלי בחלל!" : the fly-in, the living module in 3D, decorating, fun corners, the cat, the bots =====
// The station outside is the one the child built in part 5 (read from its saved progress). The module inside is a free
// 3D room: drag to look around, tap the floor to float there, tap a fun corner to open it full screen (funzones.js).

// ---------- saved state of the home (inside the part's progress object P) ----------
const START_GEARS = 30, START_TOKENS = 3;
function HOME() {
  if (!P.home) P.home = { gears: START_GEARS, tokens: START_TOKENS, items: {}, wall: 0, pots: [{}, {}, {}], lastVisit: 0, cat: { happy: 40 }, hi: {}, seen: [], practiced: 0 };
  return P.home;
}

// ---------- the station from part 5 ----------
const P5_KEY = 'mm_progress_g4geo1', P5_STAGES = ['time', 'polygons', 'area', 'symmetry', 'boxes', 'volume'];
function part5Station() {
  let s = null; try { s = JSON.parse(localStorage.getItem(P5_KEY)); } catch (e) {}
  const st = (s && s.stations) || {};
  const done = P5_STAGES.map(id => !!(st[id] && st[id].game && st[id].game.stars > 0 && st[id].quiz && st[id].quiz.stars > 0));
  let mods = ((s && s.station && s.station.mods) || []).map(m => ({ ...m }));
  const built = mods.length > 0;
  if (!mods.some(m => m.t === 'hab')) {   // there is always a living module to fly into
    const used = new Set(mods.map(m => m.s)); const free = [2, 0, 6, 10, 14, 18].find(i => !used.has(i)) ?? SLOTS.findIndex((_, i) => !used.has(i));
    mods.push({ s: free, t: 'hab', c: '#e9eef7' });
  }
  return { mods, done, built, hab: mods.find(m => m.t === 'hab') };
}

// ---------- rewards: ⚙️ per right answer, 🎟️ game tokens per finished practice ----------
CFG.reward = (kind, v, fb) => {
  const s = HOME(), mix = activeStation === 'mix' ? 2 : 1;
  if (kind === 'round') {
    const n = (2 + (v === 0 ? 1 : 0)) * mix; s.gears += n; s.practiced = (s.practiced || 0) + 1; save();
    if (fb) fb.insertAdjacentHTML('beforeend', `<div class="gear-gain">+${n} ⚙️ לבית${v === 0 ? ' (בונוס בלי טעויות!)' : ''}${mix > 1 ? ' · כפול באתגר!' : ''}</div>`);
  } else if (kind === 'quiz') {
    const n = v * 3 * mix; s.gears += n; s.tokens += 1; save();
    setTimeout(() => showToast(`🏠 קיבלתם ${n} ⚙️ לבית ו־🎟️ כרטיס לקונסולת המשחקים!`), 600);
  } else if (kind === 'game') { s.tokens += 1; save(); setTimeout(() => showToast('🎟️ קיבלתם כרטיס לקונסולת המשחקים!'), 400); }
};

// ---------- the plants grow a step each time you come back (if they were watered) ----------
const GROW_GAP = 10 * 60 * 1000;
function growPlants() {
  const s = HOME(), now = Date.now();
  s.pots.forEach(p => { if (p.seed && p.watered && p.stage < 4 && now - (p.last || 0) > GROW_GAP) { p.stage++; p.watered = false; p.last = now; p.grew = true; } });
  s.lastVisit = now; save();
}

// ---------- the room ----------
const RR = 2.4, HX = 5, FLOOR_Y = -1.5, EYE = 0.1;
const WALLS = [['#e9eef7', '#d5dcea', 'לבן'], ['#bfe9ff', '#9fd6f0', 'שמיים'], ['#ffd6a8', '#ffc48a', 'כתום'], ['#d6c6ff', '#c2adff', 'סגול'], ['#c8f0d0', '#a8e2b6', 'ירוק'], ['#ffd0dc', '#ffb8c9', 'ורוד']];
const FUN = [
  { id: 'screen', name: 'מסך המצלמות', e: '📺', icon: [-2.2, 0.3, 1.9], stand: [-2.2, EYE, 0.3] },
  { id: 'console', name: 'קונסולת משחקים', e: '🎮', icon: [0.5, 0.25, 1.45], stand: [0.5, EYE, 0.1] },
  { id: 'kitchen', name: 'המטבח החללי', e: '🍳', icon: [3.0, -0.15, 1.4], stand: [3.0, EYE, 0.1] },
  { id: 'plants', name: 'העציצים', e: '🪴', icon: [-2.2, 0.75, -1.75], stand: [-2.2, EYE, -0.2] },
  { id: 'cat', name: 'פינת החתולה', e: '🐈', icon: [0.6, -0.95, -1.15], stand: [0.6, EYE, 0.2] },
  { id: 'telescope', name: 'הטלסקופ', e: '🔭', icon: [-4.1, -0.55, -0.9], stand: [-2.6, EYE, 0] }
];
// places to put decorations: upper walls, lower walls, the floor (magnetic rugs), mid-air (tied with a string) and the ceiling
const ANCH = [
  ...[-3.6, -1.2, 1.2, 3.6].flatMap(x => [[x, 1.45, 1.72], [x, 1.45, -1.72]]).map(p => ({ t: 'wall', p })),
  ...[[-3.9, 0.2, 2.0], [-3.9, 0.2, -2.0], [4.3, 0.2, 1.95], [4.3, 0.2, -1.95], [2.0, 0.3, -2.05], [-0.9, 0.3, 2.1]].map(p => ({ t: 'wall', p })),
  ...[-3.2, -0.8, 1.6, 3.9].map(x => ({ t: 'floor', p: [x, FLOOR_Y + 0.02, 0] })),
  ...[-3, 0, 3].flatMap(x => [[x, 0.95, 0.75], [x, 0.95, -0.75]]).map(p => ({ t: 'float', p })),
  ...[-3.6, -1.2, 1.2, 3.6].map(x => ({ t: 'ceil', p: [x, 2.05, 0] }))
];
const DECOR = [
  { id: 'pic', e: '🖼️', name: 'תמונה', cost: 9, a: 'wall' }, { id: 'clock', e: '🕰️', name: 'שעון', cost: 9, a: 'wall' }, { id: 'guitar', e: '🎸', name: 'גיטרה', cost: 12, a: 'wall' },
  { id: 'books', e: '📚', name: 'מדף ספרים', cost: 9, a: 'wall' }, { id: 'shelfplant', e: '🪴', name: 'עציץ על מדף', cost: 12, a: 'wall' }, { id: 'trophy', e: '🏆', name: 'גביע', cost: 15, a: 'wall' },
  { id: 'map', e: '🗺️', name: 'מפת כוכבים', cost: 9, a: 'wall' }, { id: 'art', e: '🎨', name: 'ציור', cost: 9, a: 'wall' }, { id: 'bag', e: '🛌', name: 'שק שינה על הקיר', cost: 15, a: 'wall' },
  { id: 'cactus', e: '🌵', name: 'קקטוס במדף', cost: 9, a: 'wall' }, { id: 'target', e: '🎯', name: 'מטרה', cost: 6, a: 'wall' }, { id: 'tv', e: '🎧', name: 'אוזניות', cost: 6, a: 'wall' },
  { id: 'rug1', e: '🟦', name: 'שטיח מגנטי כחול', cost: 12, a: 'floor', rug: ['#3a6fc4', '#7fd0f0'] }, { id: 'rug2', e: '🟥', name: 'שטיח מגנטי אדום', cost: 12, a: 'floor', rug: ['#f05478', '#ffd0dc'] },
  { id: 'rug3', e: '🟩', name: 'שטיח מגנטי ירוק', cost: 12, a: 'floor', rug: ['#3cb371', '#c8f0d0'] }, { id: 'rug4', e: '🟨', name: 'שטיח מגנטי צהוב', cost: 12, a: 'floor', rug: ['#ffc83c', '#fff3b0'] },
  { id: 'teddy', e: '🧸', name: 'דובי מרחף', cost: 9, a: 'float' }, { id: 'balloons', e: '🎈', name: 'בלונים', cost: 6, a: 'float' }, { id: 'dino', e: '🦖', name: 'דינוזאור', cost: 9, a: 'float' },
  { id: 'saturn', e: '🪐', name: 'דגם שבתאי', cost: 12, a: 'float' }, { id: 'rocket', e: '🚀', name: 'דגם טיל', cost: 9, a: 'float' }, { id: 'fish', e: '🐠', name: 'דג בבועת מים', cost: 12, a: 'float' },
  { id: 'ball', e: '⚽', name: 'כדור', cost: 6, a: 'float' }, { id: 'globe', e: '🌍', name: 'גלובוס', cost: 12, a: 'float' },
  { id: 'lamp', e: '💡', name: 'מנורה', cost: 6, a: 'ceil' }, { id: 'disco', e: '🪩', name: 'כדור דיסקו', cost: 15, a: 'ceil' }, { id: 'stars', e: '✨', name: 'אורות כוכבים', cost: 9, a: 'ceil' }, { id: 'lantern', e: '🏮', name: 'פנס', cost: 9, a: 'ceil' }
];
const decorInfo = (id) => DECOR.find(d => d.id === id);
const ANCH_NAMES = { wall: 'על הקיר', floor: 'על הרצפה', float: 'מרחף באוויר', ceil: 'בתקרה' };
const PLANT_TYPES = [['sun', '🌻', 'חמנייה'], ['tomato', '🍅', 'עגבנייה'], ['straw', '🍓', 'תות'], ['tulip', '🌷', 'צבעוני'], ['cactus', '🌵', 'קקטוס'], ['carrot', '🥕', 'גזר']];
function plantEmoji(p) { if (!p.seed) return null; return ['🟤', '🌱', '🌿', '☘️', PLANT_TYPES.find(t => t[0] === p.seed)[1]][p.stage || 0]; }

function roomFaces() {
  const s = HOME(), [c1, c2] = WALLS[s.wall] || WALLS[0], F = [], N = 18;
  const box = S3.box, cyl = S3.cyl, P = (x, a) => [x, RR * Math.sin(a), RR * Math.cos(a)];
  for (let i = 0; i < 10; i++) {   // the curved shell, in panels
    const x0 = -HX + i, x1 = x0 + 1;
    for (let k = 0; k < N; k++) {
      const a0 = k / N * Math.PI * 2, a1 = (k + 1) / N * Math.PI * 2;
      if (Math.max(RR * Math.sin(a0), RR * Math.sin(a1)) < FLOOR_Y + 0.05) continue;
      F.push({ pts: [P(x0, a0), P(x1, a0), P(x1, a1), P(x0, a1)], color: (i + k) % 2 ? c1 : c2, alpha: 1, two: true, block: true });
    }
  }
  const zf = Math.sqrt(RR * RR - FLOOR_Y * FLOOR_Y);   // the floor deck, in tiles you can tap to float to
  for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) {
    const x0 = -HX + i, z0 = -zf + j * zf / 2, x1 = x0 + 1, z1 = z0 + zf / 2, y = FLOOR_Y;
    F.push({ pts: [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], color: (i + j) % 2 ? '#9aa6c2' : '#aab5cf', alpha: 1, two: true, tag: `floor:${(x0 + x1) / 2}:${(z0 + z1) / 2}` });
  }
  const cap = (x, color) => { const pts = []; for (let k = 0; k <= N; k++) { const a = k / N * Math.PI * 2; const y = RR * Math.sin(a); if (y >= FLOOR_Y) pts.push(P(x, a)); } return { pts, color, alpha: 1, two: true, block: true }; };
  F.push(cap(-HX, '#cfd6e4'), cap(HX, '#cfd6e4'));
  // the big round window at the back, looking out at space
  const win = []; for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; win.push([-HX + 0.03, 0.3 + 1.15 * Math.sin(a), 1.15 * Math.cos(a)]); }
  F.push({ pts: win, color: '#0d1640', alpha: 1, two: true, glow: 1, flat: true, bias: -0.05 });
  F.push(...cyl([-HX + 0.05, 0.3, 0], 1.3, 0.12, 0, '#2d3454', { open: true, n: 20 }));
  // the hatch at the front
  F.push(...cyl([HX - 0.05, 0.1, 0], 1.1, 0.12, 0, '#9aa6c2', { n: 18 }), ...box([HX - 0.12, 0.1, 0], [0.06, 0.25, 1.4], '#ffc83c'));
  // ceiling lights and hand rails
  [-0.6, 0.6].forEach(z => F.push(...box([0, 2.25, z], [8.6, 0.06, 0.22], '#fff6c4', { glow: 1 })));
  [-1, 1].forEach(sg => F.push(...box([0, 0.9, sg * 2.08], [9, 0.08, 0.08], '#ffc83c')));
  // the fun corners
  F.push(...box([-2.2, 0.3, 2.08], [1.7, 1.05, 0.12], '#2d3454', { tag: 'fun:screen' }), ...box([-2.2, 0.3, 2.0], [1.5, 0.85, 0.04], '#1f6fb0', { glow: 1, tag: 'fun:screen' }));
  F.push(...box([0.5, -0.75, 1.62], [1.1, 1.3, 0.6], '#7c5cd6', { tag: 'fun:console' }), ...box([0.5, -0.2, 1.3], [0.8, 0.45, 0.04], '#22a6b3', { glow: 1, tag: 'fun:console' }));
  F.push(...box([3.0, -0.95, 1.55], [1.7, 1.0, 0.7], '#ff8a3d', { tag: 'fun:kitchen' }), ...box([3.0, -0.42, 1.55], [1.75, 0.06, 0.75], '#e9eef7', { tag: 'fun:kitchen' }));
  F.push(...box([-2.2, 0.35, -1.85], [1.9, 0.08, 0.55], '#c98545', { tag: 'fun:plants' }), ...[-2.8, -2.2, -1.6].flatMap(x => cyl([x, 0.5, -1.85], 0.2, 0.25, 1, '#b5651d', { n: 10, tag: 'fun:plants' })));
  F.push(...cyl([0.6, -1.38, -1.1], 0.55, 0.16, 1, '#f05478', { n: 14, tag: 'fun:cat' }));
  F.push(...cyl([-4.1, -0.9, -0.9], 0.06, 1.2, 1, '#2d3454', { tag: 'fun:telescope' }), ...cyl([-4.1, -0.25, -0.9], 0.17, 0.9, 0, '#e9eef7', { tag: 'fun:telescope' }));
  // rugs (3D, flat on the floor, held by magnets)
  Object.entries(s.items).forEach(([ai, id]) => { const d = decorInfo(id), a = ANCH[ai]; if (!d || !d.rug) return;
    const [x, y, z] = a.p; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x0 = x - 0.8 + i * 0.4, z0 = z - 0.8 + j * 0.4;
      F.push({ pts: [[x0, y, z0], [x0 + 0.4, y, z0], [x0 + 0.4, y, z0 + 0.4], [x0, y, z0 + 0.4]], color: (i + j) % 2 ? d.rug[0] : d.rug[1], alpha: 1, two: true, flat: true, bias: -0.02, tag: 'it:' + ai });
    } });
  return F;
}
function roomSprites(t) {
  const s = HOME(), out = [];
  FUN.forEach(f => out.push({ pos: f.icon, e: f.e, size: 0.55, tag: 'fun:' + f.id, ring: true, front: 0.3 }));
  s.pots.forEach((p, i) => { const e = plantEmoji(p); if (e) out.push({ pos: [-2.8 + i * 0.6, 0.85 + (p.stage || 0) * 0.04, -1.85], e, size: 0.22 + (p.stage || 0) * 0.06, tag: 'fun:plants', front: 0.4 }); });
  out.push({ pos: [-HX + 0.2, 0.35, 0.35], e: '🌍', size: 0.7, front: 0.1 }, { pos: [3.25, -0.2, 1.3], e: '🍕', size: 0.3, tag: 'fun:kitchen', front: 0.5 }, { pos: [0.95, -1.15, -1.0], e: '🧶', size: 0.25, tag: 'fun:cat', front: 0.4 });
  Object.entries(s.items).forEach(([ai, id]) => {
    const d = decorInfo(id), a = ANCH[ai]; if (!d) return;
    if (d.rug) { [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]].forEach(([dx, dz]) => out.push({ pos: [a.p[0] + dx, a.p[1] + 0.06, a.p[2] + dz], e: '🧲', size: 0.13, front: 0.1 })); return; }
    const bob = a.t === 'float' ? Math.sin(t / 900 + +ai) * 0.12 : 0;
    out.push({ pos: [a.p[0], a.p[1] + bob, a.p[2]], e: d.e, size: a.t === 'wall' ? 0.5 : 0.45, tag: 'it:' + ai, ring: decoMode && selItem === null && false, front: 0.2 });
  });
  return out;
}

// ---------- the map: the living module in 3D + the practice stages ----------
let roomView = null, decoMode = false, selDecor = null, selItem = null, introShown = false;
function stopRoom() { if (roomView) { roomView.stop(); roomView = null; } }
function viewMap() {
  activeStation = null; stopRoom();
  const s = HOME();
  if (!s.grewChecked) { s.grewChecked = true; growPlants(); }
  const stages = STATIONS.map((st) => {
    const p = sp(st.id), stars = (p.game.stars || 0) + (p.quiz.stars || 0), plays = p.game.plays + p.quiz.attempts;
    return `<button class="stage-card ${plays ? 'done' : 'current'}" data-go="#/s/${st.id}" style="--c:${st.color}" aria-label="${st.mission}">
      <span class="dot">${st.emoji}</span>
      <span class="txt"><b>${st.id === 'mix' ? 'אתגר · ⚙️ כפול' : 'אימון'}</b><span>${st.mission}</span><small>${st.title}${plays ? ` · ${stars} ⭐ · ${plays} פעמים` : ''}</small></span></button>`;
  }).join('');
  h(`<div class="map-head"><h1>${partInfo(CFG.id).title}</h1><p class="sub">${partInfo(CFG.id).sub}</p></div>
    ${homeStatsHTML()}
    <div class="st-wrap room-wrap">
      <canvas class="st3d" aria-label="מודול המגורים בתלת־ממד – גררו כדי להסתכל מסביב"></canvas>
      ${botsHTML()}
      <div class="walk-btns" dir="ltr"><button class="wb" data-w="up" aria-label="לרחף למעלה">⏫</button><button class="wb" data-w="fwd" aria-label="קדימה">🔼</button><button class="wb" data-w="down" aria-label="לרחף למטה">⏬</button><button class="wb" data-w="back" aria-label="אחורה">🔽</button></div>
      <div class="room-hint" id="roomHint">👆 גררו כדי להסתכל מסביב · לחצו על הרצפה כדי לרחף לשם · לחצו על ⭕ כדי לשחק</div>
    </div>
    <div class="row deco-row">
      <button class="btn ${decoMode ? 'green' : ''}" id="decoBtn">${decoMode ? '✅ סיימתי לעצב' : '🎨 לעצב את הבית'}</button>
      <button class="btn ghost" id="introBtn">🎬 הכניסה לתחנה</button>
    </div>
    <div id="decoPanel" ${decoMode ? '' : 'hidden'}></div>
    <div class="mod-sheet" id="sheet" hidden></div>
    <h2 class="stages-title">אימונים – מתאמנים כמה שרוצים!</h2>
    <p class="sub">כל האימונים פתוחים. בכל פעם שאלות חדשות – וכל תשובה נכונה = ⚙️ לבית. סיימתם אימון? מקבלים 🎟️ לקונסולה.</p>
    <div class="stages">${stages}</div>
    <div class="row">
      ${skinButtonHTML('bots')}
      <button class="btn ghost" id="muteBtn">${Sound.muted ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'}</button>
      <a class="btn ghost" href="${partURL('g4-geo-p1')}">⬅ לחלק ה׳: בונים עיר בחלל!</a>
    </div>
    ${STATIONS.every(st => !hasContent(st) || complete(st)) ? nextPartHTML(CFG.id) : ''}
    <button class="parents-link" data-go="#/parents">לוח ההורים</button>
    <button class="to-list" id="toList" aria-label="גלילה לאימונים"><span>לאימונים</span><b>👇</b></button>
    ${catHTML()}`);
  $('#muteBtn').onclick = (e) => { const m = Sound.toggleMute(); e.target.textContent = m ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'; };
  $('#introBtn').onclick = () => playIntro(true);
  $('#decoBtn').onclick = () => { decoMode = !decoMode; selDecor = null; Sound.pop(); viewMapKeepView(); };
  startRoom(); startBots(); startCat(); renderDeco();
  scrollHintFor('.stages-title');
  if (!introShown && !sessionStorage.getItem('mm_rev_intro')) playIntro(false);
}
let savedView = null;
function viewMapKeepView() { if (roomView) savedView = { pos: [...roomView.pos], yaw: roomView.yaw, pitch: roomView.pitch, fov: roomView.fov }; const y = scrollY; viewMap(); scrollTo(0, y); }
function homeStatsHTML() {
  const s = HOME(), grown = s.pots.filter(p => p.seed && p.stage >= 4).length, placed = Object.keys(s.items).length;
  return `<div class="st-stats"><span class="gears">⚙️ <b>${s.gears}</b></span><span class="gears tok">🎟️ <b>${s.tokens}</b></span><span>🖼️ ${placed} פריטים</span>${grown ? `<span>🌻 ${grown} מוכנים לקטיף!</span>` : ''}</div>`;
}
function startRoom() {
  const v = roomView = S3.viewer($('.st3d'), { mode: 'free', pos: [3.6, EYE, 0], yaw: -Math.PI / 2, pitch: -0.05, spin: 0, bg: false, ambient: 0.62, fov: 1.0 });
  if (savedView) { Object.assign(v, savedView); savedView = null; }
  v.setFaces(roomFaces());
  v.onFrame = (now) => { v.setSprites(roomSprites(now)); };
  refreshMarks();
  v.onTap = (hit) => {
    const hint = $('#roomHint'); if (hint) hint.classList.add('gone');
    if (hit.mark) return placeDecor(hit.mark.i);
    const tag = hit.tag || hit.sprite || '';
    if (tag.startsWith('it:')) return openItemSheet(+tag.slice(3));
    if (tag.startsWith('fun:')) {
      if (decoMode) { showToast('בזמן עיצוב לוחצים על נקודות ➕. לחצו "סיימתי לעצב" כדי לשחק.'); return; }
      const f = FUN.find(x => x.id === tag.slice(4));
      walkTo(f.stand, () => openFun(f.id));
      return;
    }
    if (tag.startsWith('floor:')) { const [, x, z] = tag.split(':').map(Number); walkTo([Math.max(-4.3, Math.min(4.3, x)), v.pos[1], Math.max(-1.2, Math.min(1.2, z))]); }
  };
  // press-and-hold walking (forward/back along the look direction, and up/down in zero gravity)
  let holdT = null;
  const stepWalk = (w) => {
    const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), k = 0.12;
    let [x, y, z] = v.pos;
    if (w === 'fwd') { x += fx * k; z += fz * k; } if (w === 'back') { x -= fx * k; z -= fz * k; }
    if (w === 'up') y += k * 0.7; if (w === 'down') y -= k * 0.7;
    v.pos = [Math.max(-4.4, Math.min(4.4, x)), Math.max(-1.0, Math.min(1.5, y)), Math.max(-1.3, Math.min(1.3, z))]; v.idle = 240;
  };
  $$('.wb').forEach(b => {
    const start = (e) => { e.preventDefault(); stepWalk(b.dataset.w); clearInterval(holdT); holdT = setInterval(() => stepWalk(b.dataset.w), 30); };
    const end = () => clearInterval(holdT);
    b.addEventListener('pointerdown', start); b.addEventListener('pointerup', end); b.addEventListener('pointerleave', end); b.addEventListener('pointercancel', end);
  });
}
function lookAt(from, to) { const d = S3.sub(to, from); return { yaw: Math.atan2(d[0], d[2]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])) }; }
function walkTo(pos, done) {
  const v = roomView; if (!v) return;
  const f = FUN.find(x => x.stand === pos), look = f ? lookAt(pos, f.icon) : {};
  const dist = Math.hypot(...S3.sub(pos, v.pos));
  v.tween({ pos, ...look }, Math.max(350, Math.min(1400, dist * 400)), done);
}

// ---------- decorating ----------
function renderDeco() {
  const el = $('#decoPanel'); if (!el || !decoMode) return;
  const s = HOME();
  el.innerHTML = `<div class="paint"><b>🎨 צבע הקירות:</b> ${WALLS.map((w, i) => `<button class="sw ${s.wall === i ? 'on' : ''}" style="background:${w[0]}" data-w="${i}" aria-label="${w[2]}"></button>`).join('')}</div>
    ${['wall', 'floor', 'float', 'ceil'].map(t => `<h3 class="deco-h">${ANCH_NAMES[t]}</h3><div class="catalog deco-cat">${DECOR.filter(d => d.a === t).map(d =>
      `<button class="cat-item ${selDecor === d.id ? 'sel' : ''}" data-d="${d.id}"><span class="ce">${d.e}</span><b>${d.name}</b><small>${d.cost} ⚙️</small></button>`).join('')}</div>`).join('')}`;
  $$('.sw', el).forEach(b => b.onclick = () => { s.wall = +b.dataset.w; save(); Sound.pop(); roomView.setFaces(roomFaces()); renderDeco(); });
  $$('.cat-item', el).forEach(b => b.onclick = () => {
    selDecor = selDecor === b.dataset.d ? null : b.dataset.d; Sound.pop(); renderDeco(); refreshMarks();
    if (selDecor) { const d = decorInfo(selDecor); showToast(s.gears >= d.cost ? `לחצו על נקודה ➕ ${ANCH_NAMES[d.a]} כדי לשים ${d.name}` : `חסרים ${d.cost - s.gears} ⚙️ – התאמנו עוד קצת!`); scrollTo({ top: $('.room-wrap').getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); }
  });
}
function refreshMarks() {
  if (!roomView) return;
  const s = HOME(), d = selDecor && decorInfo(selDecor);
  roomView.setMarks(decoMode && d ? ANCH.map((a, i) => ({ i, pos: a.p, t: a.t })).filter(m => m.t === d.a && !s.items[m.i]) : []);
}
function placeDecor(ai) {
  const s = HOME(), d = decorInfo(selDecor); if (!d) return;
  if (s.gears < d.cost) { Sound.bad(); showToast(`חסרים ${d.cost - s.gears} ⚙️. כל תשובה נכונה באימונים נותנת ⚙️!`); return; }
  s.gears -= d.cost; s.items[ai] = d.id; save(); Sound.good(); track('home_decor', { item: d.id });
  if (Object.keys(s.items).length === 1) confetti(40);
  if (d.rug) roomView.setFaces(roomFaces());
  refreshMarks(); const st = $('.st-stats'); if (st) st.outerHTML = homeStatsHTML();
}
function openItemSheet(ai) {
  const s = HOME(), d = decorInfo(s.items[ai]), sh = $('#sheet'); if (!d) return;
  sh.innerHTML = `<div class="sheet-head"><b>${d.e} ${d.name}</b><button class="x" aria-label="סגירה">✕</button></div>
    <div class="row"><button class="btn" id="mvBtn">↔️ להזיז</button><button class="btn ghost" id="rmBtn">🗑️ להוריד (+${d.cost} ⚙️)</button></div>`;
  sh.hidden = false; showBelow(sh);
  const take = () => { s.gears += d.cost; delete s.items[ai]; save(); if (d.rug) roomView.setFaces(roomFaces()); const st = $('.st-stats'); if (st) st.outerHTML = homeStatsHTML(); };
  $('.x', sh).onclick = () => { sh.hidden = true; };
  $('#rmBtn').onclick = () => { take(); Sound.pop(); sh.hidden = true; refreshMarks(); };
  $('#mvBtn').onclick = () => { take(); sh.hidden = true; selDecor = d.id; if (!decoMode) { decoMode = true; viewMapKeepView(); } else { renderDeco(); refreshMarks(); } showToast('בחרו נקודה ➕ חדשה'); };
}

// ---------- the fly-in: from outside the station into the living module ----------
function playIntro(force) {
  introShown = true; try { sessionStorage.setItem('mm_rev_intro', '1'); } catch (e) {}
  const ST5 = part5Station(), f = slotFrame(ST5.hab.s), B = f.B;
  const T = S3.add(f.o, S3.mul(B, 1.95));   // the middle of the living module
  const U = Math.abs(B[0]) > 0.9 ? [0, 1, 0] : S3.norm(S3.cross(B, [1, 0, 0])), Wv = S3.cross(B, U);
  const ov = document.createElement('div'); ov.className = 'intro3d';
  ov.innerHTML = `<canvas aria-label="טסים אל מודול המגורים"></canvas><div class="intro-cap">${ST5.built ? 'התחנה שבניתם' : 'תחנת החלל'} – טסים אל מודול המגורים… 🏠</div>
    <button class="intro-skip">דלגו ⏭</button><div class="intro-fade"></div>`;
  document.body.appendChild(ov); document.body.classList.add('no-scroll');
  const v = S3.viewer($('canvas', ov), { mode: 'free', pos: [0, 0, 0], spin: 0, bg: true, ambient: 0.5, fov: 1.1 });
  v.locked = true; v.setFaces(stationModelFaces(ST5.mods, ST5.done));
  const DUR = 6500; let t0 = null, ended = false;
  const end = () => { if (ended) return; ended = true; $('.intro-fade', ov).classList.add('on'); Sound.pop(); setTimeout(() => { v.stop(); ov.remove(); document.body.classList.remove('no-scroll'); }, 600); };
  v.onFrame = (now) => {
    if (t0 === null) t0 = now;
    const t = Math.min(1, (now - t0) / DUR), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const phi = (1 - e) * 2.4, dist = 30 - 28.9 * e;
    const dir = S3.add(S3.add(S3.mul(B, Math.cos(phi)), S3.mul(U, Math.sin(phi) * 0.8)), S3.mul(Wv, Math.sin(phi * 0.6) * 0.6));
    v.pos = S3.add(T, S3.mul(S3.norm(dir), dist));
    const l = lookAt(v.pos, T); v.yaw = l.yaw; v.pitch = l.pitch;
    if (t > 0.88) $('.intro-fade', ov).classList.add('on');
    if (t >= 1) end();
  };
  if (!force) Sound.pop();
  $('.intro-skip', ov).onclick = end;
  addEventListener('hashchange', end, { once: true });
}

// ---------- three little cleaning bots float in the module: tap = spin; all three within 1.5 s = combo -> new skin ----------
const BOT_COLORS = [['#ffc83c', '#fff6c4'], ['#7fd0f0', '#e9fbff'], ['#3cb371', '#c8f0d0']];
function botsHTML() {
  return BOT_COLORS.map(([c1, c2], i) => `<button class="bot" data-i="${i}" aria-label="רובוטון ניקיון">
    <svg viewBox="0 0 70 70" aria-hidden="true">
      <circle cx="35" cy="36" r="24" class="skin" fill="${c1}" stroke="#2d3454" stroke-width="3.5"/>
      <path d="M17,40 Q35,54 53,40" class="skin2" fill="none" stroke="${c2}" stroke-width="5" stroke-linecap="round"/>
      <rect x="22" y="26" width="26" height="14" rx="7" fill="#2d3454"/><circle cx="30" cy="33" r="3" fill="#7fe0ff"/><circle cx="40" cy="33" r="3" fill="#7fe0ff"/>
      <path d="M35,12 v-6" stroke="#2d3454" stroke-width="3"/><circle cx="35" cy="5" r="3.5" fill="#f05478"/>
      <path d="M11,36 h-6 M59,36 h6" stroke="#2d3454" stroke-width="3" stroke-linecap="round"/><circle cx="4" cy="36" r="3" fill="#9aa6c2"/><circle cx="66" cy="36" r="3" fill="#9aa6c2"/>
    </svg></button>`).join('');
}
let botLoop = 0;
function startBots() {
  const els = $$('.bot'); if (!els.length) return;
  applySkin('bots', els, skinState('bots').cur);
  bindSkinButton('bots', () => $$('.bot'), 'רובוטונים');
  const myLoop = ++botLoop, st = els.map((el, i) => ({ el, ph: i * 2.3, spin: 0 }));
  els.forEach((el, i) => el.onclick = (e) => {
    e.stopPropagation(); const s = st[i]; if (s.spin > 0) return;
    s.spin = 70; el.classList.add('spin'); Sound.pop();
    creatureActivated('bots', els, st.every(x => x.spin > 0), 'רובוטונים', el);
  });
  const t0 = performance.now();
  const step = (now) => {
    if (myLoop !== botLoop || !document.body.contains(els[0])) return;
    const t = (now - t0) / 1000;
    st.forEach((s, i) => {
      const x = 38 + i * 24 + Math.sin(t * 0.4 + s.ph) * 8, y = 14 + Math.sin(t * 0.7 + s.ph) * 6 + i * 5;
      if (s.spin > 0 && --s.spin === 0) s.el.classList.remove('spin');
      s.el.style.left = x + '%'; s.el.style.top = y + '%';
      s.el.style.transform = `translate(-50%,-50%) rotate(${s.spin > 0 ? (70 - s.spin) * 10.3 : Math.sin(t + s.ph) * 12}deg)`;
    });
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- the engineer cat walks along the bottom and tells jokes (same cat as part 5: same accessories) ----------
const CAT_SVG = `<svg viewBox="0 0 140 160" aria-hidden="true">
      <path class="ctail" d="M104,128 q34,-6 28,-40 q-3,-12 -10,-8" stroke="#ff9f43" stroke-width="10" fill="none" stroke-linecap="round"/>
      <ellipse cx="70" cy="122" rx="36" ry="30" fill="#ff9f43" stroke="#2d3454" stroke-width="4"/>
      <ellipse cx="70" cy="128" rx="20" ry="18" fill="#ffe0bd"/>
      <rect x="44" y="96" width="52" height="26" rx="6" fill="#2d6bd6" stroke="#2d3454" stroke-width="3"/><rect x="62" y="102" width="16" height="10" rx="2" fill="#ffc83c" stroke="#2d3454" stroke-width="2"/>
      <path d="M48,96 L56,82 M92,96 L84,82" stroke="#2d6bd6" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="50" cy="150" rx="13" ry="8" fill="#ff9f43" stroke="#2d3454" stroke-width="3"/><ellipse cx="90" cy="150" rx="13" ry="8" fill="#ff9f43" stroke="#2d3454" stroke-width="3"/>
      <g class="carm"><path d="M104,112 q18,-6 20,-24" stroke="#ff9f43" stroke-width="9" fill="none" stroke-linecap="round"/>
        <g transform="translate(124,86) rotate(20)"><rect x="-3" y="-2" width="6" height="26" rx="2" fill="#9aa6c2" stroke="#2d3454" stroke-width="2"/><path d="M-9,-14 h18 v10 l-5,2 v-6 h-8 v6 l-5,-2 Z" fill="#9aa6c2" stroke="#2d3454" stroke-width="2"/></g></g>
      <path d="M36,44 L30,8 L58,28 Z M104,44 L110,8 L82,28 Z" fill="#ff9f43" stroke="#2d3454" stroke-width="4" stroke-linejoin="round"/>
      <path d="M38,36 L35,18 L50,30 Z M102,36 L105,18 L90,30 Z" fill="#ffc2d1"/>
      <circle cx="70" cy="60" r="36" fill="#ff9f43" stroke="#2d3454" stroke-width="4"/>
      <path d="M58,28 q12,-6 24,0 M54,36 q16,-8 32,0" stroke="#e07b1f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <g class="ceyes"><ellipse cx="56" cy="58" rx="7" ry="9" fill="#3cb371"/><ellipse cx="84" cy="58" rx="7" ry="9" fill="#3cb371"/>
        <ellipse cx="56" cy="59" rx="2.5" ry="7" fill="#2d3454"/><ellipse cx="84" cy="59" rx="2.5" ry="7" fill="#2d3454"/><circle cx="58" cy="54" r="2" fill="#fff"/><circle cx="86" cy="54" r="2" fill="#fff"/></g>
      <path d="M66,70 h8 l-4,5 Z" fill="#f05478"/>
      <path d="M70,75 q-5,6 -10,2 M70,75 q5,6 10,2" stroke="#2d3454" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M44,70 h-18 M44,76 h-16 M96,70 h18 M96,76 h16" stroke="#2d3454" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M34,40 Q70,8 106,40 L102,44 Q70,26 38,44 Z" fill="#ffc83c" stroke="#2d3454" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="64" y="18" width="12" height="8" rx="3" fill="#fff6c4" stroke="#2d3454" stroke-width="2"/>
      <g class="acc"></g>
    </svg>`;
function catHTML() {
  return `<button class="robot cat-eng" aria-label="החתולה המהנדסת – לחצו לבדיחה">${CAT_SVG}</button>
    <div class="bunny-hint robot-hint">לחצו עליי! 🐱</div>
    <div class="mole-bubble space-bubble" hidden><div class="mb-setup"></div><div class="mb-punch"></div></div>`;
}
function availableJokes() { return STATIONS.flatMap(st => (JOKES[st.id] || []).map((j, k) => ({ id: `${st.id}:${k}`, j }))); }
let catLoop = 0;
function startCat() {
  const a = $('.cat-eng'), bubble = $('.space-bubble'), hint = $('.robot-hint'); if (!a) return;
  applyAcc('cat', a);
  const myLoop = ++catLoop;
  let x = innerWidth * 0.3, dir = 1, pause = 0, t = 0;
  const step = () => {
    if (myLoop !== catLoop || !document.body.contains(a)) return;
    const r = a.getBoundingClientRect(), maxX = innerWidth - r.width;
    const ground = (bubble.hidden ? innerHeight - 8 : bubble.getBoundingClientRect().top - 6) - r.height;
    t++;
    if (pause > 0) pause--; else { x += dir * 1.1; if (x < 0) { x = 0; dir = 1; pause = 70; } if (x > maxX) { x = maxX; dir = -1; pause = 70; } if (Math.random() < 0.005) pause = 100; }
    a.style.transform = `translate(${x}px, ${ground + (pause ? 0 : Math.abs(Math.sin(t / 5)) * -4)}px) scaleX(${-dir})`;
    if (hint && !hint.hidden) hint.style.transform = `translate(${x + r.width / 2}px, ${ground - 18}px) translateX(-50%)`;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  if (!P.jokes) P.jokes = [];
  if (P.jokes.length) hint.hidden = true;
  let timer = null;
  const say = (setup, punch, cls = '') => {
    clearTimeout(timer); bubble.hidden = false; bubble.className = 'mole-bubble space-bubble ' + cls;
    $('.mb-setup', bubble).textContent = setup;
    const pEl = $('.mb-punch', bubble); pEl.textContent = ''; pEl.classList.remove('show');
    if (punch) timer = setTimeout(() => { pEl.textContent = punch; pEl.classList.add('show'); Sound.good(); a.classList.add('laugh'); setTimeout(() => a.classList.remove('laugh'), 1200); }, 2300);
  };
  a.onclick = () => {
    hint.hidden = true;
    if (accTap('cat', a, 'החתולה', 'קיבלה')) return;
    Sound.pop(); a.classList.remove('boing'); void a.offsetWidth; a.classList.add('boing');
    const avail = availableJokes(), next = avail.find(j => !P.jokes.includes(j.id));
    if (next) { P.jokes.push(next.id); save(); say(next.j[0], next.j[1]); accHint('cat', P.jokes.length, 'החתולה'); }
    else { P.jokes = []; save(); say('מיאו! שמעתם את כל 50 הבדיחות שלי! 🏆', 'לחצו שוב – ואתחיל מההתחלה 🐱', 'more'); }
  };
  bubble.onclick = () => { bubble.hidden = true; clearTimeout(timer); };
}

// ---------- finale (all five practices done at least once) ----------
function finale(score, n, stars) {
  Sound.win(); setTimeout(() => Sound.win(), 700); confetti(200);
  const s = HOME();
  h(`<div class="finale">
      <div class="finale-gems" style="font-size:3rem">🏠🪴📺🐈🎮</div>
      <h1>הבית שלכם בחלל מוכן! 🏠</h1>
      ${nextPartHTML(CFG.id)}
      <p class="sub" style="font-size:1.25rem">עברתם על כל מה שלמדנו – הטיל, הירח, השביט והתחנה.<br>ואפשר להמשיך להתאמן, לאסוף ⚙️ ולעצב עוד!</p>
      <div class="result-stars">${starsHTML(stars)}</div>
      <p class="sub">סה״כ ${totalStars()} ⭐ · ${s.practiced || 0} סבבי אימון · ${Object.keys(s.items).length} פריטים בבית</p>
      <div class="row"><button class="btn green" data-go="#/">הביתה 🏠</button></div>
      ${donateLine()}
    </div>`);
}

// ---------- a bouncing arrow at the bottom of the screen: the list below the 3D view is easy to miss ----------
function scrollHintFor(sel) {
  const btn = $('#toList'), target = $(sel); if (!btn || !target) return;
  btn.onclick = () => { Sound.pop(); scrollTo({ top: target.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); };
  const upd = () => { if (!btn.isConnected) { removeEventListener('scroll', upd); return; } btn.classList.toggle('gone', target.getBoundingClientRect().top < innerHeight - 80); };
  addEventListener('scroll', upd, { passive: true }); setTimeout(upd, 300); upd();
}
