// ===== כיתה ד' ספר 12 חלק 1 – "כורים אבני חן בשביטים!" : the comet mine, the miner robot, mine carts, the dig-and-strike game, the treasure chest, finale =====
const SCENE_W = 400, SCENE_H = 1500;
// mission markers go DOWN the mine: comet surface → deeper levels → the core
const MK_POS = [[250, 330], [150, 560], [250, 790], [150, 1020], [210, 1300]];
const MK_TAG = ['left', 'right', 'left', 'right', 'left'];
const LEVEL_Y = [430, 660, 890, 1120];          // tunnels with rails between the missions
const pct = (x, y) => `left:${x / SCENE_W * 100}%;top:${y / SCENE_H * 100}%`;
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// ---------- gems ----------
const GEM_TYPES = [
  { id: 'diamond', name: 'יהלום', c1: '#e9fbff', c2: '#7fd9ff', rare: true },
  { id: 'ruby', name: 'אודם', c1: '#ff8a9a', c2: '#c8102e' },
  { id: 'sapphire', name: 'ספיר', c1: '#8fc0ff', c2: '#1f4fb0' },
  { id: 'emerald', name: 'ברקת', c1: '#8ff0b0', c2: '#14874a' },
  { id: 'amethyst', name: 'אחלמה', c1: '#d6b6ff', c2: '#6b3fc4' },
  { id: 'topaz', name: 'טופז', c1: '#ffe58a', c2: '#e09a00' },
  { id: 'shard', name: 'רסיס', c1: '#e3dfd6', c2: '#8f8a80' }
];
const gemInfo = (id) => GEM_TYPES.find(g => g.id === id);
function gemSVG(id, size = 40, extra = '') {
  const g = gemInfo(id), u = id + Math.random().toString(36).slice(2, 7);
  return `<svg class="gem ${extra}" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true">
    <defs><linearGradient id="g-${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g.c1}"/><stop offset="1" stop-color="${g.c2}"/></linearGradient></defs>
    <path d="M10,6 H30 L38,16 L20,37 L2,16 Z" fill="url(#g-${u})" stroke="#2d3454" stroke-width="2" stroke-linejoin="round"/>
    <path d="M2,16 H38 M10,6 L14,16 L20,37 L26,16 L30,6 M14,16 L20,6 L26,16" fill="none" stroke="#fff" stroke-width="1.2" opacity=".55"/>
    <path d="M12,9 l4,0 l-2,5 Z" fill="#fff" opacity=".8"/></svg>`;
}
function rollGem(mistakes) {
  if (mistakes >= 2) return 'shard';
  if (mistakes === 0 && Math.random() < 0.15) return 'diamond';
  return pick(['ruby', 'sapphire', 'emerald', 'amethyst', 'topaz']);
}

// ---------- the game wrapper: dig to find the gem, then strike the right answer to mine it ----------
CFG.mine = {
  top: (r, n) => `<div class="mine-top">
      <div class="haul" aria-label="אבנים שנכרו">${Array.from({ length: n }, (_, i) => `<span class="slot ${i < r ? 'full' : ''}">${i < r && CFG.mine._got[i] ? gemSVG(CFG.mine._got[i], 26) : ''}</span>`).join('')}</div>
      <div id="mine" class="dig-wrap"></div></div>`,
  _got: [],
  rockHTML: () => `<div class="rock" id="rock"><div class="rock-stone">${gemSVG('diamond', 54, 'hidden-gem')}<i class="crk c1"></i><i class="crk c2"></i></div>
      <div class="rock-tip">⛏️ פגעו בתשובה הנכונה כדי לכרות את האבן!</div></div>`,
  dig(el, r, done) {
    if (r === 0) this._got = [];
    const N = 9, gemAt = rnd(0, N - 1);
    el.innerHTML = `<p class="dig-title">⛏️ חפרו ומצאו את אבן החן! <span class="dig-hint" id="digHint"></span></p>
      <div class="dig-grid">${Array.from({ length: N }, (_, i) => `<button class="tile" data-i="${i}" aria-label="סלע"></button>`).join('')}</div>`;
    const hint = $('#digHint', el);
    $$('.tile', el).forEach(t => t.onclick = () => {
      const i = +t.dataset.i; if (t.classList.contains('dug')) return;
      t.classList.add('dug'); Sound.pop();
      if (i === gemAt) {
        t.innerHTML = gemSVG('diamond', 34, 'found'); t.classList.add('gem-here'); Sound.good();
        hint.textContent = '✨ מצאתם!';
        $$('.tile', el).forEach(x => x.disabled = true);
        setTimeout(() => { el.classList.add('done'); done(); }, 650);
      } else {
        const d = Math.max(Math.abs(i % 3 - gemAt % 3), Math.abs(Math.floor(i / 3) - Math.floor(gemAt / 3)));
        t.innerHTML = `<span class="dirt">${pick(['🪨', '·', '∴', '🦴'])}</span>`;
        hint.textContent = d === 1 ? '🔥 חם מאוד!' : '❄️ קר…';
      }
    });
  },
  win(card, mistakes, r) {
    const id = rollGem(mistakes), rock = $('#rock', card);
    this._got[r] = id;
    if (!P.gems) P.gems = {};
    P.gems[id] = (P.gems[id] || 0) + 1; save();
    track('gem_mined', { gem: id, mistakes });
    if (rock) {
      rock.classList.add('shatter');
      $('.rock-stone', rock).innerHTML = gemSVG(id, 70, 'mined') + Array.from({ length: 8 }, (_, k) => `<i class="chip" style="--a:${k * 45}deg"></i>`).join('');
      $('.rock-tip', rock).innerHTML = `${gemInfo(id).rare ? '🌟 נדיר! ' : ''}כריתם <b>${gemInfo(id).name}</b>!${mistakes >= 2 ? ' (בלי טעויות – אבן יפה יותר)' : ''}`;
    }
    const slot = $$('.haul .slot')[r]; if (slot) { slot.classList.add('full', 'pop'); slot.innerHTML = gemSVG(id, 26); }
    if (gemInfo(id).rare) confetti(40);
    return 700;
  },
  miss(card, m) {
    const rock = $('#rock', card); if (!rock) return;
    rock.classList.add('cracked' + Math.min(m, 2));
    $('.rock-tip', rock).textContent = m >= 2 ? '😬 האבן נסדקת… נסו שוב!' : '⛏️ פספוס! נסו נקודה אחרת';
  }
};

// ---------- the mine scene ----------
function partDecor(part, done) {   // what appears at each level once its mission is done
  return done ? `<g class="vein">${[0, 1, 2, 3, 4].map(k => `<g transform="translate(${-40 + k * 20},${(k % 2) * 10 - 6}) rotate(${k * 17})"><path d="M-6,-6 H6 L9,0 L0,9 L-9,0 Z" fill="${GEM_TYPES[1 + k % 5].c2}" stroke="#2d3454" stroke-width="1.5"/></g>`).join('')}</g>` : '';
}
function mineSVG(done) {
  const r = seeded(44); let stars = '', rocks = '';
  for (let i = 0; i < 70; i++) stars += `<circle cx="${(r() * SCENE_W).toFixed(1)}" cy="${(r() * 230).toFixed(1)}" r="${(0.5 + r() * 1.4).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
  for (let i = 0; i < 60; i++) { const x = r() * SCENE_W, y = 300 + r() * 1180, s = 4 + r() * 12; rocks += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${s.toFixed(1)}" ry="${(s * .7).toFixed(1)}" fill="${r() < .5 ? '#4a3f55' : '#2c2433'}" opacity=".8"/>`; }
  const sparkles = Array.from({ length: 24 }, () => { const x = r() * SCENE_W, y = 320 + r() * 1150; return `<circle class="twinkle" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.8" fill="${pick(['#ff8a9a', '#8fc0ff', '#8ff0b0', '#ffe58a', '#fff'])}" style="animation-delay:${(r() * 3).toFixed(2)}s"/>`; }).join('');
  const track = MK_POS.map((p, i) => (i ? 'L' : 'M') + p[0] + ',' + p[1]).join(' ');
  return `<svg class="scene-svg" viewBox="0 0 ${SCENE_W} ${SCENE_H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs>
    <linearGradient id="rockg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b5a78"/><stop offset=".5" stop-color="#3b3046"/><stop offset="1" stop-color="#1c1524"/></linearGradient>
    <radialGradient id="core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c4"/><stop offset=".5" stop-color="#7fe0ff"/><stop offset="1" stop-color="#7c5cd6" stop-opacity="0"/></radialGradient>
    <linearGradient id="tailg" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#bfe9ff" stop-opacity=".8"/><stop offset="1" stop-color="#bfe9ff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${SCENE_W}" height="${SCENE_H}" fill="#060918"/>${stars}
  <!-- the moon base far away, holding the comet with a cable -->
  <circle cx="60" cy="70" r="44" fill="#cfcbc2"/><circle cx="46" cy="58" r="8" fill="#a39e94"/><circle cx="72" cy="86" r="6" fill="#a39e94"/>
  <path d="M40,30 a20,16 0 0 1 40,0 Z" fill="#cfefff" stroke="#2d3454" stroke-width="3" transform="translate(0,-2)"/>
  <path d="M80,72 Q170,120 190,250" stroke="#ffc83c" stroke-width="4" fill="none" stroke-dasharray="10 6"/>
  <!-- the comet's tail -->
  <path d="M400,170 Q300,190 230,260 L400,330 Z" fill="url(#tailg)" opacity=".7"/>
  <!-- the comet: a huge rock; we dig into it -->
  <path d="M-10,300 Q60,230 170,250 Q260,215 330,255 Q400,250 420,300 L420,1500 L-10,1500 Z" fill="url(#rockg)"/>
  <path d="M-10,300 Q60,230 170,250 Q260,215 330,255 Q400,250 420,300" fill="none" stroke="#bfe9ff" stroke-width="3" opacity=".6"/>
  ${rocks}${sparkles}
  <!-- the main shaft with a ladder -->
  <path d="${track}" fill="none" stroke="#1a1320" stroke-width="54" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${track}" fill="none" stroke="#2b2133" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${track}" fill="none" stroke="#c98545" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>
  <!-- tunnels with rails, and hanging lamps -->
  ${LEVEL_Y.map(y => `<rect x="0" y="${y - 26}" width="${SCENE_W}" height="52" fill="#241b2c"/><path d="M0,${y + 18} H${SCENE_W} M0,${y + 24} H${SCENE_W}" stroke="#9aa6c2" stroke-width="2.5"/>
    ${Array.from({ length: 14 }, (_, k) => `<rect x="${k * 30}" y="${y + 16}" width="6" height="12" fill="#7a5230"/>`).join('')}
    ${[60, 200, 340].map(x => `<line x1="${x}" y1="${y - 26}" x2="${x}" y2="${y - 10}" stroke="#9aa6c2" stroke-width="1.5"/><circle class="lamp" cx="${x}" cy="${y - 6}" r="5" fill="#ffe58a"/>`).join('')}`).join('')}
  <!-- the comet's core at the bottom -->
  <circle cx="210" cy="1400" r="110" fill="url(#core)" class="core-glow"/>
  ${MK_POS.map((p, i) => `<g transform="translate(${p[0] + (MK_TAG[i] === 'left' ? -95 : 95)},${p[1] + 34})">${partDecor(STATIONS[i].part, done[i])}</g>`).join('')}
</svg>`;
}

function viewMap() {
  activeStation = null;
  const done = STATIONS.map(st => hasContent(st) && complete(st));
  const doneCount = done.filter(Boolean).length;
  const markers = STATIONS.map((st, i) => {
    const [x, y] = MK_POS[i]; const ok = unlocked(i) && hasContent(st); const p = sp(st.id);
    const stars = (p.game.stars || 0) + (p.quiz.stars || 0);
    const state = done[i] ? 'done' : ok ? 'current' : 'locked';
    const status = done[i] ? `נכרה! ${stars} ⭐` : ok ? (stars ? `בחפירה… ${stars} ⭐` : 'לחצו להתחיל') : '🔒 נעול';
    return `<button class="mk ${state} tag-${MK_TAG[i]}" style="${pct(x, y)}" ${ok ? `data-go="#/s/${st.id}"` : 'disabled'} aria-label="משימה ${i + 1}: ${st.mission}">
      <span class="dot" style="--c:${st.color}">${done[i] ? '✓' : ok ? st.emoji : '🔒'}</span>
      <span class="tag"><b>משימה ${i + 1}</b><span>${st.mission}</span><small>${st.title} · ${status}</small></span></button>`;
  }).join('');
  const gemCount = Object.values(P.gems || {}).reduce((a, b) => a + b, 0);
  h(`<div class="map-head">
      <h1>${partInfo(CFG.id).title}</h1>
      <p class="sub">${partInfo(CFG.id).sub}<br><b>${doneCount} מתוך ${STATIONS.length}</b> משימות · ${gemCount} 💎 בתיבה</p>
    </div>
    <div class="scene mine">${mineSVG(done)}${markers}${cartsHTML()}
      ${doneCount === STATIONS.length ? '<div class="all-done mine-done">כל השביט נכרה! 💎</div>' : ''}</div>
    <div class="row">
      <button class="btn" data-go="#/chest">🧰 תיבת האוצר · ${gemCount} 💎</button>
      ${skinButtonHTML('carts')}
      <button class="btn ghost" id="muteBtn">${Sound.muted ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'}</button>
      <a class="btn ghost" href="${partURL('g4-b11-p1')}">⬅ לחלק ג׳: בונים בסיס על הירח!</a>
    </div>
    ${STATIONS.every(st => !hasContent(st) || complete(st)) ? nextPartHTML(CFG.id) : ''}
    <button class="parents-link" data-go="#/parents">לוח ההורים</button>
    ${coreHTML()}
    ${robotHTML()}`);
  $('#muteBtn').onclick = (e) => { const m = Sound.toggleMute(); e.target.textContent = m ? '🔇 צלילים כבויים' : '🔊 צלילים פועלים'; };
  startCarts(); startRobot(); startCore();
  const cur = $('.mk.current') || $$('.mk.done').pop();
  if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 150);
}

// ---------- the secret: the comet's burning heart (Han's request) ----------
// At the very bottom of the page only the top of a red circle shows, its glow breathing. Dragging it UP reveals
// the heart of the comet – red-to-yellow, with round storms swirling inside. Tapping the centre spills gems and gold.
// The first time, the gems go into the treasure chest (P.coreFound); after that the treasure only shows.
const CORE_GEMS = ['ruby', 'topaz', 'sapphire', 'emerald', 'amethyst'];
const CORE_MIN = 46, CORE_MAX = 400;
function goldSVG(size = 34) {
  return `<svg class="gold" viewBox="0 0 40 32" width="${size}" height="${size * .8}" aria-hidden="true">
    <path d="M4,24 Q2,14 10,10 Q14,3 22,6 Q32,4 36,14 Q40,24 30,28 Q18,31 8,29 Q4,28 4,24 Z" fill="#ffc83c" stroke="#7a4e00" stroke-width="2"/>
    <path d="M12,13 Q16,9 21,10 M26,12 q4,1 5,5" stroke="#fff6c4" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="14" cy="21" r="2" fill="#e09a00"/><circle cx="26" cy="22" r="2.4" fill="#e09a00"/></svg>`;
}
function coreHTML() {
  // a storm: a round spiral of hot gas that turns slowly
  const storm = (x, y, r, c, d, rev) => `<g transform="translate(${x},${y})"><g class="storm${rev ? ' rev' : ''}" style="animation-duration:${d}s">
    <circle r="${r}" fill="${c}" opacity=".45"/>
    <path d="M0,0 m${r * .9},0 a${r * .9},${r * .9} 0 1 1 ${-r * 1.4},${-r * .5} a${r * .6},${r * .6} 0 1 1 ${r * .9},${r * .3} a${r * .3},${r * .3} 0 1 1 ${-r * .35},${-r * .1}"
      fill="none" stroke="#fff6c4" stroke-width="${Math.max(2, r / 7).toFixed(1)}" stroke-linecap="round" opacity=".75"/></g></g>`;
  return `<div class="core-pull" style="height:${CORE_MIN}px" aria-label="משהו זוהר בתחתית השביט">
    <svg class="core-svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <defs>
        <radialGradient id="heartg" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#fffbe0"/><stop offset=".22" stop-color="#ffe14a"/><stop offset=".55" stop-color="#ff8a1e"/>
          <stop offset=".85" stop-color="#e3261b"/><stop offset="1" stop-color="#8c0f12"/></radialGradient>
        <radialGradient id="haloh" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#ff3b1f" stop-opacity=".55"/><stop offset="1" stop-color="#ff3b1f" stop-opacity="0"/></radialGradient>
      </defs>
      <circle class="core-halo" cx="200" cy="185" r="200" fill="url(#haloh)"/>
      <circle cx="200" cy="185" r="165" fill="url(#heartg)"/>
      <g class="core-spin">
        ${storm(120, 120, 30, '#ff5a1e', 9)}${storm(285, 140, 24, '#ff7a1e', 7, 1)}${storm(105, 250, 22, '#ffb21e', 8, 1)}
        ${storm(290, 260, 32, '#e3261b', 11)}${storm(200, 315, 16, '#ff8a1e', 6)}${storm(205, 62, 18, '#ffb21e', 6, 1)}
      </g>
      ${storm(200, 185, 40, '#fff6c4', 5)}
    </svg>
    <button class="core-heart" aria-label="מרכז השביט"></button>
    <div class="core-loot"></div>
    <div class="core-tip" hidden></div>
  </div>`;
}
function startCore() {
  const w = $('.core-pull'); if (!w) return;
  const tip = $('.core-tip', w), loot = $('.core-loot', w);
  const set = (hh) => { w.style.height = hh + 'px'; w.style.setProperty('--open', ((hh - CORE_MIN) / (CORE_MAX - CORE_MIN)).toFixed(3)); };
  const toBottom = () => scrollTo(0, document.documentElement.scrollHeight);
  const say = (t) => { tip.textContent = t; tip.hidden = false; };
  let y0 = null, h0 = CORE_MIN, moved = 0;
  w.addEventListener('pointerdown', (e) => {
    if (w.classList.contains('open')) return;
    y0 = e.clientY; h0 = w.offsetHeight; moved = 0;
    w.setPointerCapture(e.pointerId); w.classList.add('dragging');
  });
  w.addEventListener('pointermove', (e) => {
    if (y0 === null) return;
    moved = Math.max(moved, y0 - e.clientY);
    set(Math.max(CORE_MIN, Math.min(CORE_MAX, h0 + (y0 - e.clientY)))); toBottom();
  });
  const end = () => {
    if (y0 === null) return; y0 = null; w.classList.remove('dragging');
    if (w.offsetHeight > CORE_MIN + 110) {          // pulled far enough: the heart opens all the way
      set(CORE_MAX); w.classList.add('open'); Sound.good(); track('secret_core', { step: 'open' });
      say('🔥 הלב הבוער של השביט! לחצו במרכז');
      setTimeout(toBottom, 320);
    } else {
      set(CORE_MIN);
      if (moved < 8) { Sound.pop(); say('…משהו זוהר שם למטה. גררו אותו למעלה! ⬆️'); setTimeout(() => { if (!w.classList.contains('open')) tip.hidden = true; }, 2200); }
    }
  };
  w.addEventListener('pointerup', end); w.addEventListener('pointercancel', end);
  $('.core-heart', w).onclick = (e) => {
    e.stopPropagation();
    if (!w.classList.contains('open') || w.classList.contains('spilled')) return;
    w.classList.add('spilled'); Sound.win(); confetti(60);
    const items = [...CORE_GEMS.map(id => gemSVG(id, 44, 'loot-gem')), ...Array.from({ length: 4 }, () => goldSVG(38))];
    loot.innerHTML = shuffle(items).map((s, k) => {
      const a = (k / items.length) * Math.PI * 2 - Math.PI / 2, d = 92 + (k % 2) * 34;
      return `<span class="loot" style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px;animation-delay:${k * 60}ms">${s}</span>`;
    }).join('');
    if (!P.coreFound) {
      P.coreFound = true; if (!P.gems) P.gems = {};
      CORE_GEMS.forEach(id => P.gems[id] = (P.gems[id] || 0) + 1); save();
      say(`💎 אוצר סודי! ${CORE_GEMS.length} אבני חן נכנסו לתיבה`);
      const btn = $('.row [data-go="#/chest"]'), n = Object.values(P.gems).reduce((a, b) => a + b, 0);
      if (btn) btn.textContent = `🧰 תיבת האוצר · ${n} 💎`;
    } else say('✨ אתם כבר מכירים את הסוד של השביט!');
    track('secret_core', { step: 'treasure' });
  };
}

// ---------- mine carts on the rails: tap = turbo ride with sparks; all three on turbo = combo -> new skin ----------
const CART_COLORS = [['#ff8a3d', '#ffc83c'], ['#22a6b3', '#7fe0ff'], ['#f05478', '#ff9ab5']];
function cartsHTML() {
  return CART_COLORS.map(([c1, c2], i) => `<button class="cart" data-i="${i}" style="${pct(80 + i * 120, LEVEL_Y[i] + 2)}" aria-label="עגלת מכרה">
    <svg viewBox="0 0 90 64" aria-hidden="true">
      <g class="cart-load">${[18, 34, 50, 66].map((x, k) => `<path d="M${x - 7},20 L${x},10 L${x + 7},20 L${x},28 Z" fill="${GEM_TYPES[1 + (k + i) % 5].c2}" stroke="#2d3454" stroke-width="1.5"/>`).join('')}</g>
      <path d="M6,18 H84 L76,48 H14 Z" class="skin" fill="${c1}" stroke="#2d3454" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M10,28 H80" class="skin2" stroke="${c2}" stroke-width="5"/>
      ${[24, 66].map(x => `<g class="cwheel" style="transform-origin:${x}px 52px"><circle cx="${x}" cy="52" r="9" fill="#2d3454"/><circle cx="${x}" cy="52" r="3.5" fill="#9aa6c2"/><path d="M${x - 7},52 h14 M${x},45 v14" stroke="#9aa6c2" stroke-width="1.6"/></g>`).join('')}
    </svg><span class="sparks">✨🔥✨</span></button>`).join('');
}
let cartLoop = 0;
function startCarts() {
  const els = $$('.cart'); if (!els.length) return;
  applySkin('carts', els, skinState('carts').cur);
  bindSkinButton('carts', () => $$('.cart'), 'עגלות');
  const myLoop = ++cartLoop;
  const st = els.map((el, i) => ({ el, x: 60 + i * 120, dir: i % 2 ? -1 : 1, sp: 0.6 + i * 0.15, turbo: 0, bob: 0 }));
  els.forEach((el, i) => el.onclick = () => {
    const s = st[i]; if (s.turbo > 0) return;
    s.turbo = 150; el.classList.add('turbo'); Sound.pop();
    creatureActivated('carts', els, st.every(x => x.turbo > 0), 'עגלות', el);
  });
  const step = () => {
    if (myLoop !== cartLoop || !document.body.contains(els[0])) return;
    st.forEach(s => {
      const v = s.sp * (s.turbo > 0 ? 5 : 1);
      s.x += s.dir * v;
      if (s.x < 34) { s.x = 34; s.dir = 1; } if (s.x > 366) { s.x = 366; s.dir = -1; }
      if (s.turbo > 0 && --s.turbo === 0) s.el.classList.remove('turbo');
      s.bob += .3;
      s.el.style.left = (s.x / SCENE_W * 100) + '%';
      s.el.style.transform = `translate(-50%, calc(-100% + ${s.turbo > 0 ? Math.sin(s.bob * 3) * 2 : 0}px)) scaleX(${-s.dir})`;
    });
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- the miner robot (walks along the bottom of the screen, tells jokes, wears accessories) ----------
function robotHTML() {
  return `<button class="robot" aria-label="הרובוט הכורה – לחצו לבדיחה">
    <svg viewBox="0 0 140 160" aria-hidden="true">
      <g class="rtrack"><rect x="30" y="128" width="80" height="22" rx="11" fill="#2d3454"/>${[42, 58, 74, 90].map(x => `<circle cx="${x + 4}" cy="139" r="6" fill="#9aa6c2"/>`).join('')}</g>
      <rect x="38" y="64" width="64" height="66" rx="14" fill="#ffc83c" stroke="#2d3454" stroke-width="4"/>
      <rect x="52" y="82" width="36" height="22" rx="5" fill="#2d3454"/><circle cx="62" cy="93" r="4" fill="#3cb371"/><circle cx="78" cy="93" r="4" fill="#f05478"/>
      <g class="rarm"><path d="M102,84 q22,-4 26,-24" stroke="#9aa6c2" stroke-width="8" fill="none" stroke-linecap="round"/>
        <g transform="translate(128,58) rotate(-30)"><rect x="-3" y="-4" width="6" height="34" rx="2" fill="#9b5b2a" stroke="#2d3454" stroke-width="2"/><path d="M-20,-6 Q0,-18 20,-6 L16,-2 Q0,-10 -16,-2 Z" fill="#c9ced8" stroke="#2d3454" stroke-width="2.5"/></g></g>
      <path d="M38,86 q-20,6 -22,26" stroke="#9aa6c2" stroke-width="8" fill="none" stroke-linecap="round"/>
      <rect x="34" y="14" width="72" height="54" rx="18" fill="#e9eef7" stroke="#2d3454" stroke-width="4"/>
      <g class="reyes"><rect x="48" y="32" width="16" height="18" rx="7" fill="#2d3454"/><rect x="76" y="32" width="16" height="18" rx="7" fill="#2d3454"/><circle cx="58" cy="38" r="3" fill="#7fe0ff"/><circle cx="86" cy="38" r="3" fill="#7fe0ff"/></g>
      <path d="M58,58 q12,8 24,0" stroke="#2d3454" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M30,22 Q70,-10 110,22 Z" fill="#ff8a3d" stroke="#2d3454" stroke-width="4" stroke-linejoin="round"/>
      <rect x="62" y="0" width="16" height="12" rx="4" fill="#fff6c4" stroke="#2d3454" stroke-width="2.5"/><path class="beam" d="M70,4 L40,-40 L100,-40 Z" fill="#fff6c4" opacity=".25"/>
      <g class="acc"></g>
    </svg></button>
    <div class="bunny-hint robot-hint">לחצו עליי! 🤖</div>
    <div class="mole-bubble space-bubble" hidden><div class="mb-setup"></div><div class="mb-punch"></div></div>`;
}
function availableJokes() {
  const out = [];
  STATIONS.forEach((st, i) => { if (hasContent(st) && unlocked(i) && JOKES[st.id]) JOKES[st.id].forEach((j, k) => out.push({ id: `${st.id}:${k}`, j })); });
  return out;
}
let robotLoop = 0;
function startRobot() {
  const a = $('.robot'), bubble = $('.space-bubble'), hint = $('.robot-hint'); if (!a) return;
  applyAcc('robot', a);
  const myLoop = ++robotLoop;
  let x = innerWidth * 0.5, dir = 1, pause = 0, t = 0;
  const step = () => {
    if (myLoop !== robotLoop || !document.body.contains(a)) return;
    const r = a.getBoundingClientRect(), maxX = innerWidth - r.width;
    const ground = (bubble.hidden ? innerHeight - 12 : bubble.getBoundingClientRect().top - 6) - r.height;
    t++;
    if (pause > 0) pause--; else { x += dir * 0.9; if (x < 0) { x = 0; dir = 1; pause = 60; } if (x > maxX) { x = maxX; dir = -1; pause = 60; } if (Math.random() < 0.004) pause = 90; }
    a.style.transform = `translate(${x}px, ${ground + (pause ? 0 : Math.abs(Math.sin(t / 6)) * -3)}px) scaleX(${dir})`;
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
    if (accTap('robot', a, 'הרובוט')) return;
    Sound.pop(); a.classList.remove('boing'); void a.offsetWidth; a.classList.add('boing');
    const avail = availableJokes(), next = avail.find(j => !P.jokes.includes(j.id));
    if (next) { P.jokes.push(next.id); save(); say(next.j[0], next.j[1]); accHint('robot', P.jokes.length, 'הרובוט'); }
    else if (avail.length < Object.values(JOKES).flat().length) say('שמעתם את כל הבדיחות שלי בינתיים! 🤭', 'יש לי עוד – פתחו את המשימה הבאה ואספר לכם! ⛏️', 'more');
    else { P.jokes = []; save(); say('וואו, שמעתם את כל 50 הבדיחות שלי! 🏆', 'לחצו שוב – ואתחיל מההתחלה 🤖', 'more'); }
  };
  bubble.onclick = () => { bubble.hidden = true; clearTimeout(timer); };
}

// ---------- the treasure chest ----------
function viewChest() {
  activeStation = null;
  const g = P.gems || {}, total = Object.values(g).reduce((a, b) => a + b, 0);
  const kinds = GEM_TYPES.filter(t => t.id !== 'shard'), have = kinds.filter(t => g[t.id]).length;
  h(`<h1>🧰 תיבת האוצר</h1>
    <p class="sub">כל אבן שכורים במשחק נכנסת לכאן. בלי טעויות – אבנים יפות יותר, ולפעמים <b>יהלום נדיר</b>! 🌟<br><b>${total}</b> אבנים · <b>${have} מתוך ${kinds.length}</b> סוגים</p>
    <div class="chest">${GEM_TYPES.map(t => `<div class="chest-cell ${g[t.id] ? '' : 'empty'}">${gemSVG(t.id, 58)}<b>${t.name}${t.rare ? ' 🌟' : ''}</b><span>${g[t.id] ? '× ' + g[t.id] : 'עוד לא'}</span></div>`).join('')}</div>
    ${have === kinds.length ? '<div class="card center"><b>🏆 אספתם את כל סוגי האבנים – אתם כורים אגדיים!</b></div>' : '<p class="sub">אספו את כל 6 הסוגים כדי לקבל את תואר <b>כורה אגדי</b> 🏆</p>'}
    <div class="row"><button class="btn green" data-go="#/">חזרה למכרה ⛏️</button></div>`);
}
CFG.routes.chest = viewChest;

// ---------- finale ----------
function finale(score, n, stars) {
  Sound.win(); setTimeout(() => Sound.win(), 700); confetti(200);
  const total = Object.values(P.gems || {}).reduce((a, b) => a + b, 0);
  h(`<div class="finale">
      <div class="finale-gems">${['diamond', 'ruby', 'sapphire', 'emerald', 'amethyst', 'topaz'].map(id => gemSVG(id, 54, 'bob')).join('')}</div>
      <h1>כל השביט נכרה! 💎</h1>
      ${nextPartHTML(CFG.id)}
      <p class="sub" style="font-size:1.25rem">תפסתם את השביט, העמסתם עגלות, מצאתם גבישים ראשוניים, מיינתם את האוצר – והגעתם עד הלב שלו!<br>כורים מעולים!</p>
      <div class="result-stars">${starsHTML(stars)}</div>
      <p class="sub">${score} תשובות נכונות מתוך ${n} בבדיקה האחרונה · סה״כ ${totalStars()} ⭐ · ${total} 💎 בתיבה</p>
      <div class="row"><button class="btn green" data-go="#/">למכרה שלי ⛏️</button><button class="btn" data-go="#/chest">🧰 תיבת האוצר</button></div>
      ${donateLine()}
    </div>`);
}
