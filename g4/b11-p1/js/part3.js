// ===== כיתה ד' ספר 11 חלק 1 – "בונים בסיס על הירח!" : moon home screen, base modules, the alien, hopping rovers, moon tour, finale =====
const SCENE_W = 400, SCENE_H = 1400;
// mission markers (bottom -> top), which side the label goes, and where the module is built
const MK_POS = [[240, 1160], [140, 975], [240, 790], [140, 605], [240, 470]];
const MK_TAG = ['left', 'right', 'left', 'right', 'left'];
const MOD_POS = [[335, 1150], [52, 965], [335, 780], [52, 595], [338, 455]];
const ROVER_Y = [1262, 885, 700];
const pct = (x, y) => `left:${x / SCENE_W * 100}%;top:${y / SCENE_H * 100}%`;
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// ---------- base modules (built = coloured, not yet = dashed ghost) ----------
function moduleSVG(part, built) {
  const S = built ? '#2d3454' : '#8f8a80', W = built ? 4 : 3, D = built ? '' : 'stroke-dasharray="6 5"', N = (c) => built ? c : 'none';
  switch (part) {
    case 'dome': return `<rect x="-44" y="-4" width="88" height="12" rx="4" fill="${N('#9aa6c2')}" stroke="${S}" stroke-width="${W}" ${D}/>
      <path d="M-38,-4 A38,38 0 0 1 38,-4 Z" fill="${N('#cfefff')}" fill-opacity=".85" stroke="${S}" stroke-width="${W}" ${D}/>
      ${built ? '<path d="M-22,-24 q10,-14 28,-16" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="-8" y="-20" width="16" height="16" rx="3" fill="#ff8a3d"/>' : ''}`;
    case 'greenhouse': return `<path d="M-44,8 V-10 A44,30 0 0 1 44,-10 V8 Z" fill="${N('#e7f7ee')}" fill-opacity=".9" stroke="${S}" stroke-width="${W}" ${D}/>
      <path d="M-22,8 V-34 M0,8 V-40 M22,8 V-34" stroke="${S}" stroke-width="2" ${D} opacity=".6"/>
      ${built ? [-30, -12, 8, 26].map(x => `<path d="M${x},6 q-6,-14 0,-18 q6,4 0,18" fill="#3cb371"/><circle cx="${x + 3}" cy="-10" r="3" fill="#f05478"/>`).join('') : ''}`;
    case 'solar': return [-24, 24].map(x => `<line x1="${x}" y1="8" x2="${x}" y2="-14" stroke="${S}" stroke-width="${W}"/>
      <g transform="translate(${x},-22) rotate(-15)"><rect x="-22" y="-12" width="44" height="24" fill="${N('#3a6fc4')}" stroke="${S}" stroke-width="${W}" ${D}/>
      ${built ? '<path d="M-7,-12 v24 M7,-12 v24 M-22,0 h44" stroke="#9fd3f0" stroke-width="2"/>' : ''}</g>`).join('');
    case 'ice': return `<rect x="-40" y="-30" width="56" height="38" rx="6" fill="${N('#f3f0ea')}" stroke="${S}" stroke-width="${W}" ${D}/>
      ${built ? '<path d="M-12,-20 v20 M-21,-15 l18,10 M-21,-5 l18,-10" stroke="#22a6b3" stroke-width="3" stroke-linecap="round"/>' : ''}
      ${[[22, -6], [34, -6], [28, -18]].map(([x, y]) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${N('#bfe9ff')}" stroke="${S}" stroke-width="2" ${D}/>`).join('')}`;
    case 'antenna': return `<line x1="0" y1="8" x2="0" y2="-34" stroke="${S}" stroke-width="${W}"/>
      <path d="M-26,-40 Q0,-12 26,-40 Z" fill="${N('#e9eef7')}" stroke="${S}" stroke-width="${W}" ${D}/>
      <circle cx="0" cy="-30" r="4" fill="${N('#f05478')}" stroke="${S}" stroke-width="2"/>
      ${built ? '<g class="signal2"><path d="M-10,-56 q10,-8 20,0 M-18,-64 q18,-14 36,0" stroke="#ffc83c" stroke-width="3" fill="none"/></g>' : ''}
      <rect x="-14" y="2" width="28" height="8" rx="3" fill="${N('#9aa6c2')}" stroke="${S}" stroke-width="2" ${D}/>`;
  }
  return '';
}
function baseBadge(st) {
  return `<svg viewBox="-60 -70 120 90" width="150" class="badge-svg" aria-hidden="true">${moduleSVG(st.part, true)}</svg>`;
}

function moonSVG(done) {
  const r = seeded(21); let stars = '', craters = '';
  for (let i = 0; i < 90; i++) stars += `<circle cx="${(r() * SCENE_W).toFixed(1)}" cy="${(r() * 400).toFixed(1)}" r="${(0.5 + r() * 1.6).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"${r() < 0.3 ? ` class="twinkle" style="animation-delay:${(r() * 3).toFixed(2)}s"` : ''}/>`;
  for (let i = 0; i < 26; i++) { const x = r() * SCENE_W, y = 470 + r() * 900, rr = 8 + r() * 26;
    craters += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rr.toFixed(0)}" ry="${(rr * 0.42).toFixed(0)}" fill="#a39e94"/><ellipse cx="${x.toFixed(0)}" cy="${(y - rr * 0.08).toFixed(0)}" rx="${(rr * 0.78).toFixed(0)}" ry="${(rr * 0.28).toFixed(0)}" fill="#c9c5bd"/>`; }
  const track = [[200, 1300], ...MK_POS];
  let d = `M${track[0][0]},${track[0][1]}`; for (let i = 1; i < track.length; i++) d += ` L${track[i][0]},${track[i][1]}`;
  return `<svg class="scene-svg" viewBox="0 0 ${SCENE_W} ${SCENE_H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs>
    <radialGradient id="earth3" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#5fb4ff"/><stop offset="1" stop-color="#1c4fb0"/></radialGradient>
    <linearGradient id="surf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfcbc2"/><stop offset="1" stop-color="#a7a298"/></linearGradient>
  </defs>
  <rect width="${SCENE_W}" height="${SCENE_H}" fill="#060918"/>
  ${stars}
  <g class="earth-spin"><circle cx="300" cy="170" r="66" fill="url(#earth3)"/>
    <path d="M262,146 q22,-16 46,-4 q18,10 14,28 q-22,6 -36,-6 q-18,0 -24,-18 Z M300,198 q18,-6 30,8 q-6,18 -28,14 Z" fill="#45b36b"/>
    <path d="M250,190 q40,10 90,-6" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5" fill="none"/></g>
  <circle cx="300" cy="170" r="72" fill="none" stroke="#7fe0ff" stroke-width="6" opacity=".4"/>
  <text x="300" y="262" text-anchor="middle" fill="#cfe9ff" font-size="13" font-weight="700" opacity=".85">כדור הארץ</text>
  <path d="M0,420 Q120,392 220,408 T400,398 L400,1400 L0,1400 Z" fill="url(#surf)"/>
  ${craters}
  <path d="${d}" fill="none" stroke="#7d786e" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
  <path d="${d}" fill="none" stroke="#5d5950" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>
  <!-- our lander (the rocket that came from part 2) -->
  <g transform="translate(200,1300)">
    <path d="M-16,10 L-32,38 M16,10 L32,38" stroke="#2d3454" stroke-width="5" stroke-linecap="round"/>
    <rect x="-16" y="-50" width="32" height="64" rx="7" fill="#ff8a3d" stroke="#2d3454" stroke-width="4"/>
    <circle cx="0" cy="-26" r="7" fill="#bfe9ff" stroke="#2d3454" stroke-width="3"/>
    <path d="M0,-84 L17,-50 L-17,-50 Z" fill="#f05478" stroke="#2d3454" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-40,40 h18 M22,40 h18" stroke="#2d3454" stroke-width="5" stroke-linecap="round"/>
    <g transform="translate(28,-60)"><line x1="0" y1="0" x2="0" y2="-34" stroke="#2d3454" stroke-width="3"/><rect x="0" y="-34" width="26" height="16" fill="#fff" stroke="#2d3454" stroke-width="2"/>
      <path d="M0,-30 h26 M0,-22 h26" stroke="#3a6fc4" stroke-width="2.5"/><path d="M13,-29 l2.6,4.5 h-5.2 Z M13,-23 l2.6,-4.5 h-5.2 Z" fill="none" stroke="#3a6fc4" stroke-width="1.3"/></g>
  </g>
  ${MOD_POS.map((p, i) => `<g transform="translate(${p[0]},${p[1]})" class="${done[i] ? 'mod built' : 'mod'}">${moduleSVG(STATIONS[i].part, done[i])}</g>`).join('')}
</svg>`;
}

// ---------- home screen ----------
function viewMap() {
  activeStation = null;
  const done = STATIONS.map(st => hasContent(st) && complete(st));
  const doneCount = done.filter(Boolean).length;
  const markers = STATIONS.map((st, i) => {
    const [x, y] = MK_POS[i]; const ok = unlocked(i) && hasContent(st); const p = sp(st.id);
    const stars = (p.game.stars || 0) + (p.quiz.stars || 0);
    const state = done[i] ? 'done' : ok ? 'current' : 'locked';
    const status = done[i] ? `נבנה! ${stars} ⭐` : ok ? (stars ? `בבנייה… ${stars} ⭐` : 'לחצו להתחיל') : '🔒 נעול';
    return `<button class="mk ${state} tag-${MK_TAG[i]}" style="${pct(x, y)}" ${ok ? `data-go="#/s/${st.id}"` : 'disabled'} aria-label="משימה ${i + 1}: ${st.mission}">
      <span class="dot" style="--c:${st.color}">${done[i] ? '✓' : ok ? st.emoji : '🔒'}</span>
      <span class="tag"><b>משימה ${i + 1}</b><span>${st.mission}</span><small>${st.title} · ${status}</small></span></button>`;
  }).join('');
  const rocks = (P.rocks || []).length;
  h(`<div class="map-head">
      <h1>${partInfo(CFG.id).title}</h1>
      <p class="sub">${partInfo(CFG.id).sub}<br><b>${doneCount} מתוך ${STATIONS.length}</b> מודולים כבר עומדים בבסיס.</p>
    </div>
    ${moonPanHTML(`<div class="scene moon">${moonSVG(done)}${markers}${roversHTML()}
      ${doneCount === STATIONS.length ? '<div class="all-done moon-done">הבסיס על הירח מוכן! 🌙</div>' : ''}</div>`)}
    <div class="row">
      <button class="btn" data-go="#/explore">🗺️ מפת הירח · ${rocks}/${MOON_SITES.length} 💎</button>
      ${skinButtonHTML('rovers')}
      <button class="btn ghost" id="muteBtn">${Sound.muted ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'}</button>
      <a class="btn ghost" href="${partURL('g4-b10-p2')}">⬅ לחלק ב׳: מנווטים למטרה!</a>
    </div>
    ${STATIONS.every(st => !hasContent(st) || complete(st)) ? nextPartHTML(CFG.id) : ''}
    <button class="parents-link" data-go="#/parents">לוח ההורים</button>
    ${alienHTML()}`);
  $('#muteBtn').onclick = (e) => { const m = Sound.toggleMute(); e.target.textContent = m ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'; };
  startMoonPan(); startRovers(); startAlien();
  const cur = $('.mk.current') || $$('.mk.done').pop();
  // scroll the page (vertically only) to the current mission. scrollIntoView would also slide the sideways moon strip
  // to fit the mission's label, leaving the base off-centre (the missions pushed to one edge).
  if (cur) setTimeout(() => { const r = cur.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: 'smooth' }); }, 150);
}

// ---------- hopping rovers (tap = big low-gravity jump; all three in the air = combo -> new skin) ----------
const ROVER_COLORS = [['#ffc83c', '#ff8a3d'], ['#7c5cd6', '#b48cff'], ['#22a6b3', '#7fe0ff']];
function roversHTML() {
  return ROVER_COLORS.map(([c1, c2], i) => `<button class="rover" data-i="${i}" style="${pct(60 + i * 110, ROVER_Y[i])}" aria-label="רובר">
    <svg viewBox="0 0 110 80" aria-hidden="true">
      <g class="rbody">
        <line x1="70" y1="22" x2="70" y2="4" stroke="#2d3454" stroke-width="3"/><circle cx="70" cy="4" r="4" fill="#f05478"/>
        <rect x="14" y="8" width="44" height="10" rx="2" class="skin2" fill="${c2}" stroke="#2d3454" stroke-width="3"/>
        <line x1="36" y1="18" x2="36" y2="24" stroke="#2d3454" stroke-width="3"/>
        <rect x="8" y="24" width="86" height="28" rx="9" class="skin" fill="${c1}" stroke="#2d3454" stroke-width="3.5"/>
        <rect x="76" y="14" width="26" height="18" rx="6" fill="#fff" stroke="#2d3454" stroke-width="3"/>
        <circle class="reye" cx="84" cy="23" r="3.2" fill="#2d3454"/><circle class="reye" cx="94" cy="23" r="3.2" fill="#2d3454"/>
        <path class="rx" d="M81,20 l6,6 M87,20 l-6,6 M91,20 l6,6 M97,20 l-6,6" stroke="#2d3454" stroke-width="2.2"/>
      </g>
      ${[22, 51, 80].map(x => `<g class="wheel2" style="transform-origin:${x}px 60px"><circle cx="${x}" cy="60" r="11" fill="#2d3454"/><circle cx="${x}" cy="60" r="5" fill="#9aa6c2"/><path d="M${x - 9},60 h18 M${x},51 v18" stroke="#9aa6c2" stroke-width="2"/></g>`).join('')}
    </svg><span class="rstars">✨💫✨</span></button>`).join('');
}
let roverLoop = 0;
function startRovers() {
  const els = $$('.rover'); if (!els.length) return;
  applySkin('rovers', els, skinState('rovers').cur);
  bindSkinButton('rovers', () => $$('.rover'), 'רוברים');
  const myLoop = ++roverLoop;
  const st = els.map((el, i) => ({ el, x: 40 + i * 110, dir: i % 2 ? -1 : 1, sp: 0.35 + i * 0.12, y: 0, vy: 0, air: false, rot: 0 }));
  els.forEach((el, i) => el.onclick = () => {
    const s = st[i]; if (s.air) return;
    s.air = true; s.vy = -5.2; el.classList.add('air'); Sound.pop();
    creatureActivated('rovers', els, st.every(x => x.air), 'רוברים', el);
  });
  const step = () => {
    if (myLoop !== roverLoop || !document.body.contains(els[0])) return;
    st.forEach(s => {
      s.x += s.dir * s.sp;
      if (s.x < 30) { s.x = 30; s.dir = 1; } if (s.x > 370) { s.x = 370; s.dir = -1; }
      if (s.air) {
        s.vy += 0.055;                 // the Moon's weak gravity -> long, slow jumps
        s.y += s.vy; s.rot += 6 * s.dir;
        if (s.y >= 0) { s.y = 0; s.vy = 0; s.air = false; s.rot = 0; s.el.classList.remove('air'); Sound.unpop(); }
      }
      s.el.style.left = (s.x / SCENE_W * 100) + '%';
      s.el.style.transform = `translate(-50%, calc(-50% + ${s.y}px)) rotate(${s.rot}deg) scaleX(${s.dir})`;
    });
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- the alien (hops around the screen, tells jokes, wears accessories) ----------
function alienHTML() {
  return `<button class="alien" aria-label="החייזר – לחצו לבדיחה">
    <svg viewBox="0 0 140 160" aria-hidden="true">
      <defs><radialGradient id="agreen" cx=".4" cy=".3"><stop offset="0" stop-color="#b8f5a8"/><stop offset="1" stop-color="#5fcf6a"/></radialGradient></defs>
      <path d="M48,128 l-10,26 h18 Z M92,128 l10,26 h-18 Z" fill="#5fcf6a" stroke="#2d3454" stroke-width="3.5" stroke-linejoin="round"/>
      <g class="aarm-l"><path d="M30,102 q-22,-8 -22,-30" stroke="#5fcf6a" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="8" cy="70" r="7" fill="#5fcf6a" stroke="#2d3454" stroke-width="3"/></g>
      <path d="M110,102 q22,8 22,26" stroke="#5fcf6a" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="132" cy="130" r="7" fill="#5fcf6a" stroke="#2d3454" stroke-width="3"/>
      <ellipse cx="70" cy="80" rx="48" ry="54" fill="url(#agreen)" stroke="#2d3454" stroke-width="4"/>
      <path d="M38,112 q32,22 64,0 v14 q-32,16 -64,0 Z" fill="#c9d3e6" stroke="#2d3454" stroke-width="3"/>
      <circle cx="70" cy="122" r="5" fill="#ffc83c" stroke="#2d3454" stroke-width="2"/>
      <g class="antennae"><path d="M56,30 q-6,-16 -16,-20 M84,30 q6,-16 16,-20" stroke="#2d3454" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <circle cx="40" cy="10" r="6" fill="#ffc83c" stroke="#2d3454" stroke-width="2.5"/><circle cx="100" cy="10" r="6" fill="#ffc83c" stroke="#2d3454" stroke-width="2.5"/></g>
      <g class="aeyes">${[[48, 64, 11], [70, 54, 13], [92, 64, 11]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#fff" stroke="#2d3454" stroke-width="3"/><circle cx="${x + 2}" cy="${y + 1}" r="${rr * 0.5}" fill="#2d3454"/><circle cx="${x + 4}" cy="${y - 2}" r="${rr * 0.18}" fill="#fff"/>`).join('')}</g>
      <path d="M54,88 q16,14 32,0" stroke="#2d3454" stroke-width="3.5" fill="#f05478" stroke-linejoin="round"/>
      <ellipse cx="36" cy="84" rx="6" ry="4" fill="#ff9ab5" opacity=".7"/><ellipse cx="104" cy="84" rx="6" ry="4" fill="#ff9ab5" opacity=".7"/>
      <g class="acc"></g>
    </svg></button>
    <div class="bunny-hint alien-hint">לחצו עליי! 👽</div>
    <div class="mole-bubble space-bubble" hidden><div class="mb-setup"></div><div class="mb-punch"></div></div>`;
}
function availableJokes() {
  const out = [];
  STATIONS.forEach((st, i) => { if (hasContent(st) && unlocked(i) && JOKES[st.id]) JOKES[st.id].forEach((j, k) => out.push({ id: `${st.id}:${k}`, j })); });
  return out;
}
let alienLoop = 0;
function startAlien() {
  const a = $('.alien'), bubble = $('.space-bubble'), hint = $('.alien-hint'); if (!a) return;
  applyAcc('alien', a);
  const myLoop = ++alienLoop;
  let x = innerWidth * 0.55, y = 0, vy = 0, vx = 0.9, rest = 60, rot = 0;
  const step = () => {
    if (myLoop !== alienLoop || !document.body.contains(a)) return;
    const r = a.getBoundingClientRect(), maxX = innerWidth - r.width;
    const ground = (bubble.hidden ? innerHeight - 16 : bubble.getBoundingClientRect().top - 6) - r.height;   // stand on top of the joke bubble
    if (rest > 0) { rest--; if (rest === 0) { vy = -(5 + Math.random() * 3); vx = (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random() * 1.4); } }
    else { vy += 0.09; y += vy; x += vx; rot = vx * 4;
      if (x < 0) { x = 0; vx = Math.abs(vx); } if (x > maxX) { x = maxX; vx = -Math.abs(vx); }
      if (y >= 0) { y = 0; vy = 0; rest = 50 + Math.floor(Math.random() * 90); rot = 0; } }
    a.style.transform = `translate(${x}px, ${ground + y}px) rotate(${rot}deg)`;
    if (hint && !hint.hidden) hint.style.transform = `translate(${x + r.width / 2}px, ${ground + y - 20}px) translateX(-50%)`;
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
    if (accTap('alien', a, 'החייזר')) return;
    Sound.pop(); a.classList.remove('boing'); void a.offsetWidth; a.classList.add('boing');
    const avail = availableJokes(), next = avail.find(j => !P.jokes.includes(j.id));
    if (next) { P.jokes.push(next.id); save(); say(next.j[0], next.j[1]); accHint('alien', P.jokes.length, 'החייזר'); }
    else if (avail.length < Object.values(JOKES).flat().length) say('שמעתם את כל הבדיחות שלי בינתיים! 🤭', 'יש לי עוד המון – בנו את המודול הבא ואספר לכם עוד! 🏗️', 'more');
    else { P.jokes = []; save(); say('וואו, שמעתם את כל 50 הבדיחות שלי! 🏆', 'לחצו שוב – ואתחיל מההתחלה 👽', 'more'); }
  };
  bubble.onclick = () => { bubble.hidden = true; clearTimeout(timer); };
}

// ---------- the moon tour: other places on the Moon (just for fun) – find a moon gem in each ----------
const MOON_SITES = [
  { id: 'beresheet', name: 'הריסות "בראשית"', short: 'בראשית', where: 'ים השלווה', x: 64, y: 27, emoji: '🇮🇱',
    facts: ['"בראשית" של עמותת SpaceIL והתעשייה האווירית הייתה החללית הישראלית הראשונה שהגיעה לירח.', 'ב־11 באפריל 2019 היא ניסתה לנחות בים השלווה – והתרסקה. על החללית היה שלט: "עם ישראל חי".'],
    q: { text: '"בראשית" הגיעה לירח ב־2019. כמה שנים אחרי הנחיתה הראשונה של בני אדם (1969)?', answer: 50, options: [50, 40, 60, 5] } },
  { id: 'apollo11', name: 'אתר הנחיתה של אפולו 11', short: 'אפולו 11', where: 'ים השקט', x: 72, y: 50, emoji: '👣',
    facts: ['ב־20 ביולי 1969 ניל ארמסטרונג ובאז אולדרין היו בני האדם הראשונים שהלכו על הירח.', 'אין על הירח רוח וגשם – לכן טביעות הרגליים שלהם עדיין שם!'],
    q: { text: 'על הירח הכל שוקל בערך שישית. ילד ששוקל 36 ק"ג – כמה ישקול בערך על הירח?', answer: 6, options: [6, 30, 12, 216] } },
  { id: 'lunokhod', name: 'הרובר לונוחוד 1', short: 'לונוחוד 1', where: 'ים הגשמים', x: 30, y: 33, emoji: '🚙',
    facts: ['ב־1970 נחת לונוחוד 1 הסובייטי – הרובר הראשון שנסע על גוף בחלל אחר.', 'נהגים על כדור הארץ שלטו בו מרחוק, ממש כמו מכונית על שלט!'],
    q: { text: 'לונוחוד 1 נחת ב־1970, ו"בראשית" ב־2019. כמה שנים עברו ביניהם?', answer: 49, options: [49, 50, 59, 39] } },
  { id: 'change4', name: 'הצד הרחוק של הירח', short: 'הצד הרחוק', where: 'מכתש פון קרמן', x: 50, y: 50, far: true, emoji: '🌑',
    facts: ['מכדור הארץ אנחנו תמיד רואים רק צד אחד של הירח.', 'ב־3 בינואר 2019 החללית הסינית צ\'אנג־אה 4 הייתה הראשונה שנחתה בצד הרחוק, יחד עם הרובר יוטו־2.'],
    q: { text: 'צ\'אנג־אה 4 נחתה ב־2019, 50 שנה אחרי אפולו 11. באיזו שנה נחת אפולו 11?', answer: 1969, options: [1969, 1959, 1979, 2069] } },
  { id: 'tycho', name: 'מכתש טיכו', short: 'טיכו', where: 'בדרום הירח', x: 40, y: 70, emoji: '💥',
    facts: ['טיכו הוא מכתש צעיר ובהיר שנוצר מפגיעה של סלע ענק מהחלל.', 'יוצאות ממנו "קרניים" בהירות ארוכות – רואים אותן מכדור הארץ אפילו במשקפת!'],
    q: { text: 'הקוטר של מכתש טיכו הוא בערך 85 ק"מ. כמה זה בעיגול לעשרות?', answer: 90, options: [90, 80, 100, 85] } },
  { id: 'southpole', name: 'הקוטב הדרומי', short: 'הקוטב הדרומי', where: 'מכתשים מוצלים', x: 58, y: 88, emoji: '🧊',
    facts: ['בקוטב הדרומי יש מכתשים שהשמש אף פעם לא מאירה – ומדענים מצאו שם סימנים לקרח של מים.', 'ב־23 באוגוסט 2023 החללית ההודית צ\'נדראיאן־3 נחתה קרוב לקוטב הדרומי.'],
    q: { text: 'צ\'נדראיאן־3 נחתה ב־2023, ו"בראשית" הגיעה ב־2019. כמה שנים ביניהן?', answer: 4, options: [4, 3, 14, 40] } }
];
function siteSVG(id) {
  const ground = '<rect width="360" height="220" fill="#060918"/><g fill="#fff"><circle cx="30" cy="20" r="1.5"/><circle cx="120" cy="40" r="1.2"/><circle cx="300" cy="30" r="1.6"/><circle cx="220" cy="15" r="1"/></g><path d="M0,150 Q90,138 180,148 T360,144 L360,220 L0,220 Z" fill="#bdb8ae"/><ellipse cx="60" cy="190" rx="30" ry="8" fill="#a39e94"/><ellipse cx="300" cy="200" rx="24" ry="6" fill="#a39e94"/>';
  const earth = '<circle cx="300" cy="60" r="26" fill="#3a8ae6"/><path d="M286,52 q10,-8 22,-2 q6,8 0,14 q-12,0 -22,-12 Z" fill="#45b36b"/>';
  const S = {
    beresheet: `${ground}${earth}<g transform="translate(170,160) rotate(-18)"><rect x="-40" y="-26" width="70" height="30" rx="5" fill="#d9dde6" stroke="#2d3454" stroke-width="3"/><circle cx="-10" cy="-11" r="9" fill="#8a8f9c" stroke="#2d3454" stroke-width="2"/>
      <g transform="translate(10,-22)"><rect x="0" y="0" width="22" height="15" fill="#fff" stroke="#2d3454" stroke-width="1.5"/><path d="M0,3 h22 M0,12 h22" stroke="#1f5bd1" stroke-width="2"/><path d="M11,4.5 l2.4,4 h-4.8 Z M11,10.5 l2.4,-4 h-4.8 Z" fill="none" stroke="#1f5bd1" stroke-width="1"/></g></g>
      <path d="M90,176 l30,-20 M240,170 l-22,-18 M200,190 l14,-6" stroke="#2d3454" stroke-width="4" stroke-linecap="round"/><circle cx="110" cy="190" r="6" fill="#8a8f9c"/><rect x="250" y="178" width="14" height="8" fill="#ffc83c" stroke="#2d3454" stroke-width="2" transform="rotate(20 257 182)"/>`,
    apollo11: `${ground}${earth}<g transform="translate(150,150)"><path d="M-34,0 L-46,24 M34,0 L46,24 M-14,4 L-20,26 M14,4 L20,26" stroke="#2d3454" stroke-width="4"/><rect x="-36" y="-26" width="72" height="30" fill="#ffc83c" stroke="#2d3454" stroke-width="3"/><path d="M-36,-12 h72" stroke="#c98a00" stroke-width="2"/></g>
      <g transform="translate(250,100)"><line x1="0" y1="0" x2="0" y2="60" stroke="#2d3454" stroke-width="3"/><rect x="0" y="0" width="40" height="24" fill="#fff" stroke="#2d3454" stroke-width="1.5"/><path d="M0,4 h40 M0,10 h40 M0,16 h40 M0,22 h40" stroke="#e0434f" stroke-width="2.2"/><rect x="0" y="0" width="16" height="12" fill="#1f3c88"/></g>
      ${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${200 + i * 16}" cy="${186 - (i % 2) * 6}" rx="5" ry="3" fill="#8a857b"/>`).join('')}`,
    lunokhod: `${ground}${earth}<g transform="translate(180,150)"><path d="M-50,0 a50,20 0 0 0 100,0 Z" fill="#c9d3e6" stroke="#2d3454" stroke-width="3"/><path d="M-50,0 A50,18 0 0 1 50,0" fill="#3a6fc4" stroke="#2d3454" stroke-width="3" transform="rotate(-24 -50 0)"/>
      ${[-36, -12, 12, 36].map(x => `<circle cx="${x}" cy="22" r="10" fill="#2d3454"/><circle cx="${x}" cy="22" r="4" fill="#9aa6c2"/>`).join('')}<line x1="30" y1="-6" x2="44" y2="-30" stroke="#2d3454" stroke-width="3"/><circle cx="44" cy="-32" r="4" fill="#f05478"/></g>
      <path d="M40,196 q60,-14 100,-26" stroke="#8a857b" stroke-width="6" stroke-dasharray="4 6" fill="none"/>`,
    change4: `${ground.replace('#bdb8ae', '#9d988e')}<g transform="translate(140,148)"><path d="M-26,0 L-36,22 M26,0 L36,22" stroke="#2d3454" stroke-width="4"/><rect x="-28" y="-30" width="56" height="32" rx="4" fill="#e0b24a" stroke="#2d3454" stroke-width="3"/><rect x="-62" y="-28" width="30" height="16" fill="#3a6fc4" stroke="#2d3454" stroke-width="2"/><rect x="32" y="-28" width="30" height="16" fill="#3a6fc4" stroke="#2d3454" stroke-width="2"/></g>
      <g transform="translate(260,172)"><rect x="-20" y="-14" width="40" height="16" rx="4" fill="#f3f0ea" stroke="#2d3454" stroke-width="2.5"/><rect x="-30" y="-24" width="24" height="8" fill="#3a6fc4" stroke="#2d3454" stroke-width="2"/><rect x="6" y="-24" width="24" height="8" fill="#3a6fc4" stroke="#2d3454" stroke-width="2"/>${[-14, 0, 14].map(x => `<circle cx="${x}" cy="6" r="5" fill="#2d3454"/>`).join('')}</g>
      <text x="180" y="40" text-anchor="middle" fill="#cfe9ff" font-size="14" font-weight="700">מכאן לא רואים את כדור הארץ!</text>`,
    tycho: `<rect width="360" height="220" fill="#a7a298"/>${Array.from({ length: 16 }, (_, i) => `<path d="M180,110 L${180 + 200 * Math.cos(i * 0.39)},${110 + 140 * Math.sin(i * 0.39)}" stroke="#f1eee8" stroke-width="${3 + (i % 3) * 2}" opacity=".7"/>`).join('')}
      <circle cx="180" cy="110" r="46" fill="#8a857b" stroke="#f1eee8" stroke-width="6"/><circle cx="180" cy="110" r="30" fill="#77726a"/><circle cx="180" cy="110" r="7" fill="#d9d6cf"/>`,
    southpole: `${ground.replace('#bdb8ae', '#8f8a80')}<path d="M40,150 Q120,108 200,150 Z" fill="#1d2230"/>${[[90, 140], [110, 135], [130, 142], [150, 138]].map(([x, y]) => `<path d="M${x},${y} l5,-9 l5,9 l-5,4 Z" fill="#bfe9ff" opacity=".9"/>`).join('')}
      <g transform="translate(270,150)"><path d="M-20,0 L-28,20 M20,0 L28,20" stroke="#2d3454" stroke-width="4"/><rect x="-22" y="-26" width="44" height="28" rx="3" fill="#e9c46a" stroke="#2d3454" stroke-width="3"/><rect x="-34" y="-46" width="68" height="14" fill="#3a6fc4" stroke="#2d3454" stroke-width="2"/></g>${earth}`
  };
  return `<svg class="site-svg" viewBox="0 0 360 220" aria-hidden="true">${S[id]}</svg>`;
}
function viewExplore(args) {
  activeStation = null;
  if (!P.rocks) P.rocks = [];
  const site = MOON_SITES.find(s => s.id === args[0]);
  if (!site) {
    const pins = MOON_SITES.filter(s => !s.far).map(s => `<button class="pin ${P.rocks.includes(s.id) ? 'got' : ''}" style="left:${s.x}%;top:${s.y}%" data-go="#/explore/${s.id}"><span>${s.emoji}</span><small>${s.short}</small></button>`).join('');
    const far = MOON_SITES.find(s => s.far);
    h(`<h1>🔭 סיור בירח</h1>
      <p class="sub">בחרו מקום על הירח. בכל מקום מסתתרת אבן ירח 💎 – פתרו את החידה כדי לאסוף אותה!<br><b>${P.rocks.length} מתוך ${MOON_SITES.length}</b> אבני ירח נאספו.</p>
      <div class="moonmap"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="mg" cx=".4" cy=".35"><stop offset="0" stop-color="#eeebe4"/><stop offset="1" stop-color="#a7a298"/></radialGradient></defs>
        <circle cx="50" cy="50" r="48" fill="url(#mg)"/>
        <ellipse cx="60" cy="33" rx="9" ry="8" fill="#8f8a80" opacity=".8"/><ellipse cx="67" cy="49" rx="10" ry="8" fill="#8f8a80" opacity=".8"/><ellipse cx="34" cy="33" rx="14" ry="11" fill="#8f8a80" opacity=".8"/>
        <ellipse cx="25" cy="52" rx="10" ry="14" fill="#8f8a80" opacity=".7"/><ellipse cx="54" cy="64" rx="7" ry="5" fill="#8f8a80" opacity=".6"/>
        <circle cx="40" cy="70" r="3" fill="#f1eee8"/>${Array.from({ length: 10 }, (_, i) => `<path d="M40,70 L${40 + 14 * Math.cos(i * .63)},${70 + 10 * Math.sin(i * .63)}" stroke="#f1eee8" stroke-width=".6" opacity=".7"/>`).join('')}
      </svg>${pins}</div>
      <button class="btn far-side ${P.rocks.includes(far.id) ? 'got' : ''}" data-go="#/explore/${far.id}">${far.emoji} מסביב לירח – ${far.name}</button>
      <div class="row"><button class="btn green" data-go="#/">חזרה לבסיס 🌙</button></div>`);
    return;
  }
  const got = P.rocks.includes(site.id);
  const opts = shuffle(site.q.options);
  h(`<h2>${site.emoji} ${site.name}</h2>
    <p class="sub">${site.where}</p>
    <div class="card site-card">${siteSVG(site.id)}${site.facts.map(f => `<p>${f}</p>`).join('')}</div>
    <div class="card site-q">${got ? '<p class="center"><b>💎 כבר אספתם את אבן הירח של המקום הזה!</b></p>' : `
      <div class="prompt">💎 חידה לאבן הירח:<br>${site.q.text}</div>
      <div class="options">${opts.map(o => `<button class="opt" data-v="${o}"><span class="ltr">${o}</span></button>`).join('')}</div><div class="feedback" id="fb"></div>`}</div>
    <div class="row"><button class="btn ghost" data-go="#/explore">⬅ למפת הירח</button><button class="btn green" data-go="#/">לבסיס 🌙</button></div>`);
  if (!got) $$('.opt').forEach(b => b.onclick = () => {
    if (+b.dataset.v === site.q.answer) {
      b.classList.add('correct'); $$('.opt').forEach(x => x.disabled = true);
      P.rocks.push(site.id); save(); Sound.win(); confetti(70); track('moon_gem', { site: site.id, gems: P.rocks.length });
      $('#fb').className = 'feedback good';
      $('#fb').textContent = P.rocks.length === MOON_SITES.length ? `💎 אספתם את כל ${MOON_SITES.length} אבני הירח – חוקרי ירח אמיתיים! 🏆` : `💎 אספתם אבן ירח! (${P.rocks.length} מתוך ${MOON_SITES.length})`;
    } else { b.classList.add('wrong'); b.disabled = true; Sound.bad(); $('#fb').className = 'feedback bad'; $('#fb').textContent = 'כמעט! נסו שוב'; }
    showBelow($('#fb'));
  });
}
CFG.routes.explore = viewExplore;

// ---------- finale ----------
// ---------- the finale: two-way radio contact between the moon base's comm station and the Earth ----------
// Glowing wave packets fly up to the Earth (cyan) and back down to the dish (gold) all the time; each arrival
// makes a ring of light. SVG + SMIL (animateMotion), so it is light and runs on every phone.
function commSVG() {
  const up = 'M96,176 Q190,70 300,74', down = 'M304,92 Q214,128 106,186';
  const packet = (path, color, begin, dur) => `<g filter="url(#cmGlow)" opacity="0">
      <path d="M-4,-11 A13,13 0 0 1 -4,11 M3,-16 A19,19 0 0 1 3,16 M10,-21 A25,25 0 0 1 10,21" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>
      <animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" rotate="auto" path="${path}"/>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.85;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></g>`;
  const ring = (cx, cy, r0, r1, color, begin, dur) => `<circle cx="${cx}" cy="${cy}" r="${r0}" fill="none" stroke="${color}" stroke-width="3" filter="url(#cmGlow)" opacity="0">
      <animate attributeName="r" values="${r0};${r1};${r1}" keyTimes="0;.4;1" dur="${dur / 3}s" begin="${begin}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values=".95;0;0" keyTimes="0;.4;1" dur="${dur / 3}s" begin="${begin}s" repeatCount="indefinite"/></circle>`;
  const D = 2.4, stars = Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 170}" r="${(i % 3) * 0.5 + 0.6}" fill="#fff" opacity="${0.4 + (i % 4) * 0.15}"/>`).join('');
  return `<svg class="comm-scene" viewBox="0 0 400 260" aria-label="תחנת התקשורת בירח מדברת עם כדור הארץ">
    <defs>
      <filter id="cmGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <radialGradient id="cmEarth" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#9fe3ff"/><stop offset=".6" stop-color="#2a7fd0"/><stop offset="1" stop-color="#0b3a75"/></radialGradient>
      <radialGradient id="cmHalo" cx=".5" cy=".5" r=".5"><stop offset=".7" stop-color="#7fd0f0" stop-opacity=".55"/><stop offset="1" stop-color="#7fd0f0" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="400" height="260" rx="22" fill="#070b22"/>${stars}
    <circle cx="318" cy="70" r="58" fill="url(#cmHalo)"/>
    <circle cx="318" cy="70" r="42" fill="url(#cmEarth)"/>
    <path d="M296,52 q14,-12 28,-2 q8,12 -6,18 q-16,4 -22,-16 Z M326,84 q16,-6 24,6 q-8,14 -22,10 Z" fill="#3cb371"/>
    <path d="M286,74 q20,-8 40,2 M300,98 q16,-6 30,0" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55" fill="none"/>
    <path d="${up}" fill="none" stroke="#7fe0ff" stroke-width="2" stroke-dasharray="3 9" opacity=".45" filter="url(#cmGlow)"><animate attributeName="stroke-dashoffset" from="0" to="-48" dur="1s" repeatCount="indefinite"/></path>
    <path d="${down}" fill="none" stroke="#ffd84a" stroke-width="2" stroke-dasharray="3 9" opacity=".4" filter="url(#cmGlow)"><animate attributeName="stroke-dashoffset" from="0" to="-48" dur="1s" repeatCount="indefinite"/></path>
    <path d="M0,214 Q120,186 230,204 T400,196 V260 H0 Z" fill="#a39e94"/><path d="M0,226 Q140,206 260,222 T400,214 V260 H0 Z" fill="#8b867c"/>
    <ellipse cx="200" cy="236" rx="26" ry="6" fill="#77736a"/><ellipse cx="330" cy="226" rx="16" ry="4" fill="#77736a"/>
    <g transform="translate(84,198)">
      <rect x="-14" y="-6" width="28" height="12" rx="3" fill="#cfd6e4" stroke="#2d3454" stroke-width="2.5"/>
      <path d="M0,-6 V-26" stroke="#2d3454" stroke-width="4"/>
      <g transform="translate(2,-30) rotate(-38)"><path d="M-20,0 A20,10 0 0 0 20,0 Z" fill="#e9eef7" stroke="#2d3454" stroke-width="2.5"/><path d="M0,-2 V-14" stroke="#2d3454" stroke-width="2.5"/><circle cx="0" cy="-15" r="3.2" fill="#f05478" filter="url(#cmGlow)"><animate attributeName="opacity" values="1;.3;1" dur="1s" repeatCount="indefinite"/></circle></g>
    </g>
    ${[0, 0.8, 1.6].map(b => packet(up, '#7fe0ff', b, D)).join('')}
    ${[0.4, 1.2, 2.0].map(b => packet(down, '#ffd84a', b, D)).join('')}
    ${ring(318, 70, 44, 66, '#7fe0ff', D * 0.9, D)}${ring(102, 172, 8, 34, '#ffd84a', D * 0.9 + 0.4, D)}
    <g class="cm-say"><rect x="10" y="122" width="128" height="24" rx="12" fill="#7fe0ff"/><text x="74" y="139" text-anchor="middle" font-size="13" font-weight="800" fill="#07203a">שלום, כדור הארץ!</text></g>
    <g class="cm-say two"><rect x="236" y="124" width="128" height="24" rx="12" fill="#ffd84a"/><text x="300" y="141" text-anchor="middle" font-size="13" font-weight="800" fill="#3a2a00">שומעים אתכם, הירח!</text></g>
  </svg>`;
}

function finale(score, n, stars) {
  Sound.win(); setTimeout(() => Sound.win(), 700); confetti(200);
  h(`<div class="finale">
      ${commSVG()}
      <svg viewBox="-200 -90 400 130" width="280" aria-hidden="true">${STATIONS.map((st, i) => `<g transform="translate(${-160 + i * 80},0) scale(.85)">${moduleSVG(st.part, true)}</g>`).join('')}</svg>
      <h1>הבסיס על הירח מוכן! 🌙</h1>
      ${nextPartHTML(CFG.id)}
      <p class="sub" style="font-size:1.25rem">כיפת מגורים, חממה, פאנלים סולריים, מחסן קרח ותחנת תקשורת – הכל עומד!<br>מהנדסי ירח מעולים!</p>
      <div class="result-stars">${starsHTML(stars)}</div>
      <p class="sub">${score} תשובות נכונות מתוך ${n} בבדיקה האחרונה · סה״כ ${totalStars()} ⭐</p>
      <div class="row"><button class="btn green" data-go="#/">לבסיס שלי 🌙</button><button class="btn" data-go="#/explore">🔭 סיור בירח</button></div>
      ${donateLine()}
    </div>`);
}
