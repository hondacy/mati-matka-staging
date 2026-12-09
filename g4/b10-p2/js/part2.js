// ===== כיתה ד' ספר 10 חלק 2 – "מנווטים למטרה!" : space home screen, moving targets, astronaut bunny, space fish, finale =====
const SCENE_W = 400, SCENE_H = 1400;
// bottom (target 1) -> top (target 5)
const TARGET_POS = [[235, 1070], [110, 850], [285, 630], [110, 410], [275, 190]];
const TAG_SIDE = ['left', 'right', 'left', 'right', 'left'];
const pct = (x, y) => `left:${x / SCENE_W * 100}%;top:${y / SCENE_H * 100}%`;

function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function pathThrough(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}

// ---------- the scene (static SVG) ----------
function spaceSVG(reached, allDone) {
  const r = seeded(11); let stars = '';
  for (let i = 0; i < 150; i++) {
    const x = r() * SCENE_W, y = r() * 1250, rad = 0.5 + r() * 1.7;
    stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" fill="#fff" opacity="${(0.35 + r() * 0.65).toFixed(2)}"${r() < 0.3 ? ` class="twinkle" style="animation-delay:${(r() * 3).toFixed(2)}s"` : ''}/>`;
  }
  const pts = [[200, 1250], ...TARGET_POS];
  const prog = pts.slice(0, Math.min(reached + 2, pts.length));
  return `<svg class="scene-svg" viewBox="0 0 ${SCENE_W} ${SCENE_H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs>
    <linearGradient id="deep" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#03050f"/><stop offset=".55" stop-color="#0b1236"/><stop offset=".85" stop-color="#142060"/><stop offset="1" stop-color="#1c2f80"/>
    </linearGradient>
    <radialGradient id="neb1"><stop offset="0" stop-color="#b14cff" stop-opacity=".45"/><stop offset="1" stop-color="#b14cff" stop-opacity="0"/></radialGradient>
    <radialGradient id="neb2"><stop offset="0" stop-color="#ff5d8f" stop-opacity=".35"/><stop offset="1" stop-color="#ff5d8f" stop-opacity="0"/></radialGradient>
    <radialGradient id="neb3"><stop offset="0" stop-color="#3fd0ff" stop-opacity=".3"/><stop offset="1" stop-color="#3fd0ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="earth" cx=".4" cy=".2" r=".9"><stop offset="0" stop-color="#5fb4ff"/><stop offset=".6" stop-color="#2a6fd6"/><stop offset="1" stop-color="#173f8f"/></radialGradient>
    <radialGradient id="atmo2"><stop offset=".88" stop-color="#7fe0ff" stop-opacity="0"/><stop offset=".93" stop-color="#7fe0ff" stop-opacity=".75"/><stop offset="1" stop-color="#7fe0ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="mars" cx=".35" cy=".3"><stop offset="0" stop-color="#ff9a6b"/><stop offset="1" stop-color="#b8442a"/></radialGradient>
    <radialGradient id="gas" cx=".35" cy=".3"><stop offset="0" stop-color="#ffe2a6"/><stop offset="1" stop-color="#d9893d"/></radialGradient>
  </defs>
  <rect width="${SCENE_W}" height="${SCENE_H}" fill="url(#deep)"/>
  <ellipse cx="90" cy="300" rx="190" ry="140" fill="url(#neb1)"/>
  <ellipse cx="330" cy="760" rx="170" ry="130" fill="url(#neb2)"/>
  <ellipse cx="80" cy="1010" rx="160" ry="110" fill="url(#neb3)"/>
  ${stars}
  <!-- planets -->
  <g transform="translate(345,330)"><circle r="30" fill="url(#gas)"/><path d="M-28,-6 Q0,2 28,-6 M-29,6 Q0,13 29,6" stroke="#c46f2a" stroke-width="3" fill="none" opacity=".6"/>
    <ellipse rx="52" ry="12" fill="none" stroke="#ffd98a" stroke-width="5" transform="rotate(-16)" opacity=".9"/></g>
  <g transform="translate(52,640)"><circle r="20" fill="url(#mars)"/><circle cx="-6" cy="-5" r="4" fill="#a63e25" opacity=".6"/><circle cx="7" cy="6" r="3" fill="#a63e25" opacity=".6"/></g>
  <g transform="translate(345,1010)"><circle r="18" fill="#e9e4d6"/><circle cx="-5" cy="-4" r="4" fill="#cfc8b5"/><circle cx="6" cy="5" r="3" fill="#cfc8b5"/></g>
  <g class="comet" transform="translate(60,170)"><path d="M0,0 L-70,-26" stroke="#bfe9ff" stroke-width="3" stroke-linecap="round" opacity=".7"/><circle r="5" fill="#fff"/></g>
  <!-- the Earth below us -->
  <circle cx="200" cy="1960" r="730" fill="url(#atmo2)"/>
  <circle cx="200" cy="1960" r="680" fill="url(#earth)"/>
  <path d="M60,1330 q40,-30 90,-10 q30,14 60,-6 q40,-20 70,4 q20,20 -10,40 L40,1400 Z" fill="#45b36b" opacity=".85"/>
  <path d="M280,1300 q30,-16 70,-2 q30,12 50,40 L400,1400 L300,1400 q-30,-40 -20,-100 Z" fill="#45b36b" opacity=".85"/>
  <path d="M120,1300 q50,-16 110,-4" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45" fill="none"/>
  <text x="200" y="1385" text-anchor="middle" fill="#dff6ff" font-size="13" font-weight="700" opacity=".8">כדור הארץ</text>
  <!-- flight path -->
  <path d="${pathThrough(pts)}" fill="none" stroke="#9fdcff" stroke-opacity=".55" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>
  ${prog.length > 1 ? `<path d="${pathThrough(prog)}" fill="none" stroke="#ffc83c" stroke-width="6" stroke-linecap="round" class="trail"/>` : ''}
</svg>`;
}

const TARGET_SVG = `<svg viewBox="-60 -60 120 120" aria-hidden="true"><g class="spin">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="0" y1="-38" x2="0" y2="-54" stroke="#ff7a8a" stroke-width="6" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g>
  <circle r="40" fill="#f03c50"/><circle r="30" fill="#fff"/><circle r="20" fill="#f03c50"/><circle r="10" fill="#fff"/><circle r="40" fill="none" stroke="#2d3454" stroke-width="4"/></svg>`;
const BURST_SVG = `<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="58" fill="url(#bg2)"/>
  <defs><radialGradient id="bg2"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ffe28a"/><stop offset=".6" stop-color="#ffb347" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient></defs>
  <g class="rays">${Array.from({ length: 14 }, (_, i) => `<polygon points="-3,-12 0,${-(36 + (i % 3) * 10)} 3,-12" fill="${i % 2 ? '#fff3b0' : '#fff'}" transform="rotate(${i * 360 / 14})"/>`).join('')}</g>
  <circle r="14" fill="#ffb347"/><circle r="8" fill="#fff"/></svg>`;
const ROCKET_SVG = `<svg viewBox="0 0 60 130" aria-hidden="true">
  <g class="flame"><path d="M20,104 Q30,140 40,104 Z" fill="#ff8a3d"/><path d="M24,104 Q30,126 36,104 Z" fill="#ffe28a"/></g>
  <path d="M14,70 L2,100 L14,96 Z M46,70 L58,100 L46,96 Z" fill="#7c5cd6" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/>
  <rect x="14" y="34" width="32" height="70" rx="6" fill="#ff8a3d" stroke="#2d3454" stroke-width="3"/>
  <circle cx="30" cy="56" r="7" fill="#bfe9ff" stroke="#2d3454" stroke-width="3"/>
  <rect x="18" y="80" width="24" height="8" fill="#22a6b3"/>
  <path d="M30,2 L47,36 L13,36 Z" fill="#f05478" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/></svg>`;

function viewMap() {
  activeStation = null;
  const done = STATIONS.map(st => hasContent(st) && complete(st));
  const doneCount = done.filter(Boolean).length;
  let reached = 0; STATIONS.forEach((st, i) => { if (hasContent(st) && unlocked(i)) reached = i; });
  const allDone = doneCount === STATIONS.length;
  const seen = Math.min(P.seenHits || 0, doneCount);
  const targets = STATIONS.map((st, i) => {
    const [x, y] = TARGET_POS[i]; const ok = unlocked(i) && hasContent(st); const p = sp(st.id);
    const stars = (p.game.stars || 0) + (p.quiz.stars || 0);
    const hitShown = done[i] && i < seen;
    const state = done[i] ? 'done' : ok ? 'current' : 'locked';
    const status = done[i] ? `יורטה! ${stars} ⭐` : ok ? (stars ? `בעבודה… ${stars} ⭐` : 'לחצו להתחיל') : '🔒 נעולה';
    return `<button class="tg ${state} tag-${TAG_SIDE[i]} ${hitShown ? 'hit' : ''}" data-i="${i}" style="${pct(x, y)};--d:${5 + i * 1.3}s" ${ok ? `data-go="#/s/${st.id}"` : 'disabled'} aria-label="מטרה ${i + 1}: ${st.mission}">
      <span class="tgt">${hitShown ? BURST_SVG : TARGET_SVG}${hitShown ? '<i class="tick">✓</i>' : ''}</span>
      <span class="tag"><b>מטרה ${i + 1} ${st.emoji}</b><span>${st.title}</span><small>${status}</small></span>
    </button>`;
  }).join('');
  // the rocket waits below the next target it has to hit (at the start: just above the Earth)
  const rocketAt = seen === 0 ? [200, 1200] : [TARGET_POS[Math.min(seen, 4)][0], TARGET_POS[Math.min(seen, 4)][1] + 115];
  h(`<div class="map-head space-head">
      <h1>${partInfo(CFG.id).title} 🎯</h1>
      <p class="sub">${partInfo(CFG.id).sub}<br><b>${doneCount} מתוך ${STATIONS.length}</b> מטרות יורטו.</p>
    </div>
    <div class="scene space">
      ${spaceSVG(reached, allDone)}
      <div class="warp w1"></div><div class="warp w2"></div>
      ${targets}
      ${seen < STATIONS.length ? `<div class="rocket2" style="${pct(...rocketAt)}">${ROCKET_SVG}</div>` : ''}
      ${allDone ? `<div class="all-done">כל המטרות יורטו! 💥</div>` : ''}
    </div>
    <div class="row"><button class="btn ghost" id="muteBtn">${Sound.muted ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'}</button>
      ${skinButtonHTML('fish')}
      <a class="btn ghost" href="${partURL('g4-b10-p1')}">⬅ לחלק א': בונים את טיל החץ!</a></div>
    ${STATIONS.every(st => !hasContent(st) || complete(st)) ? nextPartHTML(CFG.id) : ''}
    <button class="parents-link" data-go="#/parents">לוח ההורים</button>
    ${bunnyHTML()}${fishHTML()}`);
  $('#muteBtn').onclick = (e) => { const m = Sound.toggleMute(); e.target.textContent = m ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'; };
  startBunny(); startFish();
  // play the interception of a target that was just completed
  if (doneCount > seen) playHit(seen);
  else {
    const cur = $('.tg.current') || $$('.tg.done').pop();
    if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 150);
  }
}

async function playHit(i) {
  if (!$(`.tg[data-i="${i}"]`)) return;
  const tg = $(`.tg[data-i="${i}"]`), rocket = $('.rocket2'), scene = $('.scene');
  tg.scrollIntoView({ block: 'center', behavior: 'smooth' });
  await new Promise(r => setTimeout(r, 700));
  const W = scene.clientWidth, H = scene.clientHeight;
  const from = [parseFloat(rocket.style.left) / 100 * W, parseFloat(rocket.style.top) / 100 * H];
  const to = [TARGET_POS[i][0] / SCENE_W * W, TARGET_POS[i][1] / SCENE_H * H];
  Sound.pop();
  await rocket.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(calc(-50% + ${to[0] - from[0]}px), calc(-50% + ${to[1] - from[1]}px)) scale(.8)` }],
    { duration: 1100, easing: 'ease-in', fill: 'forwards' }).finished;
  rocket.style.opacity = 0;
  tg.classList.add('hit');
  $('.tgt', tg).innerHTML = BURST_SVG + '<i class="tick">✓</i>';
  const boom = document.createElement('div'); boom.className = 'boom'; boom.innerHTML = BURST_SVG; boom.style.cssText = pct(...TARGET_POS[i]);
  scene.appendChild(boom);
  Sound.win(); confetti(60);
  P.seenHits = i + 1; save();
  setTimeout(() => { boom.remove(); if (!location.hash || location.hash === '#/' || location.hash === '#') viewMap(); }, 1900);
}

// ---------- the astronaut bunny (floats inside the screen, tells jokes) ----------
function bunnyHTML() {
  return `<button class="bunny" aria-label="הארנב האסטרונאוט – לחצו לבדיחה">
    <svg viewBox="0 0 200 240" aria-hidden="true">
      <defs>
        <radialGradient id="visor" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".45" stop-color="#bfe9ff" stop-opacity=".25"/><stop offset="1" stop-color="#7fb8e6" stop-opacity=".35"/></radialGradient>
        <linearGradient id="suit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9e2f2"/></linearGradient>
        <radialGradient id="fur" cx=".4" cy=".35"><stop offset="0" stop-color="#fbf6f0"/><stop offset="1" stop-color="#e3d6c8"/></radialGradient>
      </defs>
      <!-- backpack -->
      <rect x="40" y="128" width="120" height="78" rx="18" fill="#c9d3e6" stroke="#2d3454" stroke-width="4"/>
      <rect x="52" y="200" width="16" height="16" rx="4" fill="#6b7190"/><rect x="132" y="200" width="16" height="16" rx="4" fill="#6b7190"/>
      <g class="jet"><path d="M54,216 Q60,238 66,216 Z" fill="#ffb347"/><path d="M134,216 Q140,238 146,216 Z" fill="#ffb347"/></g>
      <!-- legs & boots -->
      <rect x="66" y="190" width="28" height="34" rx="12" fill="url(#suit)" stroke="#2d3454" stroke-width="4"/>
      <rect x="106" y="190" width="28" height="34" rx="12" fill="url(#suit)" stroke="#2d3454" stroke-width="4"/>
      <path d="M62,222 h36 v8 a6 6 0 0 1 -6 6 h-24 a6 6 0 0 1 -6 -6 Z M102,222 h36 v8 a6 6 0 0 1 -6 6 h-24 a6 6 0 0 1 -6 -6 Z" fill="#7c5cd6" stroke="#2d3454" stroke-width="3"/>
      <!-- body -->
      <rect x="58" y="124" width="84" height="80" rx="30" fill="url(#suit)" stroke="#2d3454" stroke-width="4"/>
      <rect x="80" y="146" width="40" height="30" rx="8" fill="#e8eef8" stroke="#2d3454" stroke-width="3"/>
      <circle cx="90" cy="156" r="4" fill="#f05478"/><circle cx="102" cy="156" r="4" fill="#ffc83c"/><circle cx="112" cy="156" r="4" fill="#3cb371"/>
      <rect x="88" y="165" width="24" height="5" rx="2" fill="#22a6b3"/>
      <!-- patch: a little rocket -->
      <circle cx="70" cy="140" r="9" fill="#2d3454"/><path d="M70,133 l4,8 h-8 Z M67,141 h6 v4 h-6 Z" fill="#ff8a3d"/>
      <!-- arms & gloves -->
      <g class="arm-l"><rect x="30" y="128" width="34" height="22" rx="11" fill="url(#suit)" stroke="#2d3454" stroke-width="4" transform="rotate(-25 47 139)"/><circle cx="28" cy="122" r="11" fill="#ff8a3d" stroke="#2d3454" stroke-width="3"/></g>
      <g class="arm-r"><rect x="136" y="128" width="34" height="22" rx="11" fill="url(#suit)" stroke="#2d3454" stroke-width="4" transform="rotate(25 153 139)"/><circle cx="172" cy="122" r="11" fill="#ff8a3d" stroke="#2d3454" stroke-width="3"/></g>
      <!-- helmet ring -->
      <rect x="62" y="116" width="76" height="14" rx="7" fill="#9aa6c2" stroke="#2d3454" stroke-width="3"/>
      <!-- head inside the helmet -->
      <g class="ears"><ellipse cx="80" cy="30" rx="11" ry="30" fill="url(#fur)" stroke="#2d3454" stroke-width="3" transform="rotate(-10 80 30)"/><ellipse cx="80" cy="34" rx="5" ry="20" fill="#f6b6c6" transform="rotate(-10 80 34)"/>
        <ellipse cx="120" cy="30" rx="11" ry="30" fill="url(#fur)" stroke="#2d3454" stroke-width="3" transform="rotate(10 120 30)"/><ellipse cx="120" cy="34" rx="5" ry="20" fill="#f6b6c6" transform="rotate(10 120 34)"/></g>
      <ellipse cx="100" cy="84" rx="36" ry="32" fill="url(#fur)" stroke="#2d3454" stroke-width="3"/>
      <g class="beyes"><ellipse cx="86" cy="80" rx="6" ry="7.5" fill="#2d3454"/><ellipse cx="114" cy="80" rx="6" ry="7.5" fill="#2d3454"/><circle cx="88" cy="77" r="2.4" fill="#fff"/><circle cx="116" cy="77" r="2.4" fill="#fff"/></g>
      <ellipse cx="78" cy="94" rx="7" ry="4.5" fill="#f6b6c6" opacity=".8"/><ellipse cx="122" cy="94" rx="7" ry="4.5" fill="#f6b6c6" opacity=".8"/>
      <path d="M95,91 q5,5 10,0 q-5,-4 -10,0 Z" fill="#f05478" stroke="#2d3454" stroke-width="2"/>
      <path class="bsmile" d="M100,96 v5 M92,103 q8,7 16,0" stroke="#2d3454" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <rect x="95" y="104" width="10" height="7" rx="2" fill="#fff" stroke="#2d3454" stroke-width="1.6"/>
      <path d="M70,92 h-16 M70,97 h-15 M130,92 h16 M130,97 h15" stroke="#8a7d72" stroke-width="1.6" stroke-linecap="round"/>
      <g class="acc"></g>
      <!-- glass helmet -->
      <circle cx="100" cy="72" r="62" fill="url(#visor)" stroke="#2d3454" stroke-width="4"/>
      <path d="M58,52 q14,-30 46,-34" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>
      <circle cx="140" cy="44" r="5" fill="#fff" opacity=".6"/>
      <rect x="96" y="6" width="8" height="12" rx="3" fill="#9aa6c2" stroke="#2d3454" stroke-width="2"/><circle cx="100" cy="4" r="5" fill="#f05478" class="antenna"/>
    </svg>
  </button>
  <div class="bunny-hint">לחצו עליי! 🐰</div>
  <div class="mole-bubble space-bubble" hidden><div class="mb-setup"></div><div class="mb-punch"></div></div>`;
}
function availableJokes() {
  const out = [];
  STATIONS.forEach((st, i) => { if (hasContent(st) && unlocked(i) && JOKES[st.id]) JOKES[st.id].forEach((j, k) => out.push({ id: `${st.id}:${k}`, j })); });
  return out;
}
let floatLoop = 0;
function startBunny() {
  const b = $('.bunny'), bubble = $('.space-bubble'), hint = $('.bunny-hint'); if (!b) return;
  const size = () => b.getBoundingClientRect();
  let x = innerWidth * 0.6, y = innerHeight * 0.45, vx = 0.45, vy = 0.3, rot = 0, tt = 0;
  const myLoop = ++floatLoop;
  const step = () => {
    if (myLoop !== floatLoop || !document.body.contains(b)) return;
    const r = size(), top = 70, maxX = innerWidth - r.width, maxY = innerHeight - r.height;
    tt += 0.016;
    vx += (Math.random() - 0.5) * 0.02; vy += (Math.random() - 0.5) * 0.02;
    vx = Math.max(-0.7, Math.min(0.7, vx)); vy = Math.max(-0.6, Math.min(0.6, vy));
    x += vx; y += vy;
    if (x < 0) { x = 0; vx = Math.abs(vx); } if (x > maxX) { x = maxX; vx = -Math.abs(vx); }
    if (y < top) { y = top; vy = Math.abs(vy); } if (y > maxY) { y = maxY; vy = -Math.abs(vy); }
    rot = Math.sin(tt * 0.8) * 10;
    b.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
    if (hint && !hint.hidden) hint.style.transform = `translate(${x + r.width * 0.5}px, ${y - 18}px) translateX(-50%)`;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  if (!P.jokes) P.jokes = [];
  if (P.jokes.length) hint.hidden = true;
  let timer = null;
  const say = (setup, punch, cls = '') => {
    clearTimeout(timer);
    bubble.hidden = false; bubble.className = 'mole-bubble space-bubble ' + cls;
    $('.mb-setup', bubble).textContent = setup;
    const pEl = $('.mb-punch', bubble); pEl.textContent = ''; pEl.classList.remove('show');
    if (punch) timer = setTimeout(() => { pEl.textContent = punch; pEl.classList.add('show'); Sound.good(); b.classList.add('laugh'); setTimeout(() => b.classList.remove('laugh'), 1200); }, 2300);
  };
  applyAcc('bunny', b);
  b.onclick = () => {
    hint.hidden = true;
    if (accTap('bunny', b, 'הארנב')) return;
    Sound.pop();
    b.classList.remove('boing'); void b.offsetWidth; b.classList.add('boing');
    const avail = availableJokes(), next = avail.find(x => !P.jokes.includes(x.id));
    if (next) { P.jokes.push(next.id); save(); say(next.j[0], next.j[1]); accHint('bunny', P.jokes.length, 'הארנב'); }
    else if (avail.length < Object.values(JOKES).flat().length) say('שמעתם את כל הבדיחות שלי בינתיים! 🤭', 'יש לי עוד המון – פגעו במטרה הבאה ואספר לכם עוד! 🎯', 'more');
    else { P.jokes = []; save(); say('וואו, שמעתם את כל 50 הבדיחות שלי! 🏆', 'לחצו שוב – ואתחיל מההתחלה 🐰', 'more'); }
  };
  bubble.onclick = () => { bubble.hidden = true; clearTimeout(timer); };
}

// ---------- space fish in water-filled helmets ----------
const FISH_COLORS = [['#ff8a3d', '#ffb347'], ['#f05478', '#ff9ab5'], ['#3cb371', '#8be0a8']];
function fishHTML() {
  return FISH_COLORS.map(([c1, c2], i) => `<button class="sfish" data-i="${i}" aria-label="דג חלל">
    <svg viewBox="0 0 120 100" aria-hidden="true">
      <rect x="2" y="40" width="16" height="26" rx="5" fill="#c9d3e6" stroke="#2d3454" stroke-width="3"/>
      <g class="fjet"><path d="M4,66 Q10,84 16,66 Z" fill="#ffc83c"/></g>
      <circle cx="62" cy="50" r="44" fill="#7fd3ff" fill-opacity=".35" stroke="#2d3454" stroke-width="3.5"/>
      <path d="M22,52 q40,-14 80,0 v24 q-40,18 -80,0 Z" fill="#3fa8f0" opacity=".35"/>
      <g class="fbody">
        <path class="skin2" d="M34,50 L18,36 L20,64 Z" fill="${c2}" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/>
        <ellipse class="skin" cx="62" cy="50" rx="28" ry="19" fill="${c1}" stroke="#2d3454" stroke-width="3"/>
        <path class="skin2" d="M58,32 q8,-12 16,0" fill="${c2}" stroke="#2d3454" stroke-width="2.5"/>
        <path d="M60,48 q6,8 2,14" stroke="${c2}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle class="feye" cx="76" cy="45" r="6" fill="#fff" stroke="#2d3454" stroke-width="2"/><circle class="feye" cx="78" cy="45" r="3" fill="#2d3454"/>
        <path class="fx" d="M71,40 l10,10 M81,40 l-10,10" stroke="#2d3454" stroke-width="3"/>
        <path d="M86,56 q-4,4 -8,2" stroke="#2d3454" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </g>
      <circle cx="92" cy="22" r="4" fill="#fff" opacity=".7" class="bub b1"/><circle cx="84" cy="14" r="2.6" fill="#fff" opacity=".7" class="bub b2"/>
      <path d="M34,22 q16,-14 38,-12" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>
    </svg><span class="fstars">💫⭐💫</span></button>`).join('');
}
function startFish() {
  const fish = $$('.sfish'); if (!fish.length) return;
  applySkin('fish', fish, skinState('fish').cur);
  bindSkinButton('fish', () => $$('.sfish'), 'דגים');
  const myLoop = floatLoop;
  const st = fish.map((f, i) => ({ f, x: innerWidth * (0.15 + i * 0.3), y0: innerHeight * (0.3 + i * 0.22), y: 0, dir: i % 2 ? -1 : 1, sp: 0.6 + i * 0.25, ph: i * 2, mode: 'swim', vx: 0, vy: 0, rot: 0, until: 0 }));
  st.forEach(s => s.y = s.y0);
  fish.forEach((f, i) => f.onclick = () => {
    const s = st[i]; if (s.mode !== 'swim') return;
    s.mode = 'dizzy'; s.until = performance.now() + 4200; s.vx = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 3); s.vy = -(8 + Math.random() * 4);
    f.classList.add('dizzy'); Sound.bad();
    creatureActivated('fish', fish, st.every(x => x.mode === 'dizzy'), 'דגים', f);
  });
  const step = (now) => {
    if (myLoop !== floatLoop || !document.body.contains(fish[0])) return;
    st.forEach(s => {
      const r = s.f.getBoundingClientRect(), maxX = innerWidth - r.width, maxY = innerHeight - r.height, top = 64;
      if (s.mode === 'swim') {
        s.x += s.dir * s.sp; s.ph += 0.03;
        s.y += (s.y0 + Math.sin(s.ph) * 22 - s.y) * 0.05;
        if (s.x < -10) { s.x = -10; s.dir = 1; } if (s.x > maxX + 10) { s.x = maxX + 10; s.dir = -1; }
        s.rot += (0 - s.rot) * 0.1;
      } else if (s.mode === 'dizzy') {
        s.vy += 0.12;               // a little gravity so it keeps bouncing around the top
        s.x += s.vx; s.y += s.vy; s.rot += 22;
        if (s.x < 0) { s.x = 0; s.vx = Math.abs(s.vx); Sound.unpop(); } if (s.x > maxX) { s.x = maxX; s.vx = -Math.abs(s.vx); Sound.unpop(); }
        if (s.y < top) { s.y = top; s.vy = Math.abs(s.vy) * 0.9; Sound.unpop(); }
        if (s.y > innerHeight * 0.45) { s.vy = -Math.abs(s.vy) - 2; }
        if (now > s.until) { s.mode = 'recover'; s.f.classList.remove('dizzy'); s.y0 = Math.max(top + 40, Math.min(maxY - 40, s.y + 80)); s.rot = s.rot % 360; }
      } else {
        s.rot += (0 - s.rot) * 0.08; s.y += (s.y0 - s.y) * 0.03;
        if (Math.abs(s.rot) < 2) { s.rot = 0; s.mode = 'swim'; }
      }
      s.f.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${s.rot}deg) scaleX(${s.dir})`;
    });
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- finale ----------
function finale(score, n, stars) {
  Sound.win(); setTimeout(() => Sound.win(), 700); confetti(200);
  P.seenHits = STATIONS.length - 1; save();
  h(`<div class="finale">
      <div class="finale-burst"></div>
      <h1>כל המטרות יורטו! 💥</h1>
      ${nextPartHTML(CFG.id)}
      <p class="sub" style="font-size:1.25rem">ניווטתם את הטיל בחלל ופגעתם בכל 5 המטרות הזזות.<br>טייסים מעולים!</p>
      <div class="result-stars">${starsHTML(stars)}</div>
      <p class="sub">${score} תשובות נכונות מתוך ${n} בבדיקה האחרונה · סה״כ ${totalStars()} ⭐</p>
      <div class="row"><button class="btn green" data-go="#/">לצפות ביירוט האחרון 🚀</button></div>
      ${donateLine()}
    </div>`);
}
