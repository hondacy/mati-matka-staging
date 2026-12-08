// ===== Shared: skins (texture + colour) for the playful home-screen creatures, a combo toast, and a skin collection =====
// Tap all three creatures within a time window -> COMBO! all three get a new texture and colour.
// GRADED: every part has its own 3 skins and a shorter window (part 1: 3 s … part 4: 1.6 s – about as fast as a
// 9–10-year-old can tap three moving targets; don't go below ~1.5 s). Each combo unlocks the next skin; the choice is saved.
// Elements to recolour carry class="skin" (main colour) or class="skin2" (secondary colour).

const SKINS = [
  { name: 'רגיל', kind: 'none' },
  { name: 'פסים', kind: 'stripes', pal: [['#ff8a3d', '#fff3d6'], ['#7c5cd6', '#ffc83c'], ['#22a6b3', '#ffffff']] },
  { name: 'נקודות', kind: 'dots', pal: [['#f05478', '#ffffff'], ['#3cb371', '#fff3b0'], ['#3a6fc4', '#ff8a3d']] },
  { name: 'זהב', kind: 'gold' },
  { name: 'קשת בענן', kind: 'rainbow' },
  { name: 'זיגזג', kind: 'zigzag', pal: [['#ffc83c', '#2d3454'], ['#ff8a3d', '#7c5cd6'], ['#8be0a8', '#f05478']] },
  { name: 'משבצות', kind: 'checker', pal: [['#2d3454', '#ffffff'], ['#f05478', '#ffe28a'], ['#22a6b3', '#ffc83c']] },
  { name: 'גלקסיה', kind: 'galaxy' },
  { name: 'להבה', kind: 'flame' },
  { name: 'קרח', kind: 'ice' },
  { name: 'ניאון', kind: 'neon' },
  { name: 'שיש', kind: 'marble', pal: [['#f4f1ea', '#9aa6c2'], ['#e8e0d0', '#b08a5a'], ['#e6ecf5', '#6b7fa6']] },
  { name: 'הסוואה', kind: 'camo', pal: [['#6b8e4e', '#3e5a2b'], ['#c2a46b', '#7a5c33'], ['#7f8c99', '#3d4653']] },
  { name: 'כרום', kind: 'chrome' },
  { name: 'פיקסלים', kind: 'pixels', pal: [['#3cb371', '#2d3454'], ['#ff8a3d', '#ffe58a'], ['#7c5cd6', '#7fe0ff']] },
  { name: 'כוכבים', kind: 'stars', pal: [['#2d6bd6', '#ffe58a'], ['#f05478', '#ffffff'], ['#22a6b3', '#ffc83c']] },
  { name: 'זוהר', kind: 'glow' },
  { name: 'מעוינים', kind: 'diamonds', pal: [['#7c5cd6', '#ffc83c'], ['#22a6b3', '#ffffff'], ['#f05478', '#2d3454']] },
  { name: 'גלים', kind: 'waves', pal: [['#3a6fc4', '#bfe9ff'], ['#3cb371', '#fff3b0'], ['#ff8a3d', '#ffffff']] }
];
// per group: how fast all three must be tapped (ms), and which 3 skins it collects (indices into SKINS; 0 = regular)
const GROUP_COMBO = {
  birds:  { window: 3000, skins: [0, 1, 2, 3], three: 'שלוש' },      // part 1
  fish:   { window: 2500, skins: [0, 4, 5, 6], three: 'שלושת' },     // part 2
  rovers: { window: 2000, skins: [0, 7, 8, 9], three: 'שלושת' },     // part 3
  carts:  { window: 1600, skins: [0, 10, 11, 12], three: 'שלוש' },   // part 4
  drones: { window: 1500, skins: [0, 13, 14, 15], three: 'שלושת' },  // part 5 – the floor: faster is too hard at this age
  bots:   { window: 1500, skins: [0, 16, 17, 18], three: 'שלושת' }   // part 6 – stays at the floor
};
const groupSkins = (group) => (GROUP_COMBO[group] ? GROUP_COMBO[group].skins : SKINS.map((_, i) => i));

function skinDefs(group, idx) {
  const s = SKINS[idx]; if (s.kind === 'none') return '';
  let out = '';
  for (let i = 0; i < 3; i++) {
    const id = `sk-${group}-${idx}-${i}`;
    const [a, b] = s.pal ? s.pal[i] : ['#fff', '#000'];
    let body;
    switch (s.kind) {
      case 'stripes': body = `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="9" height="9" fill="${a}"/><rect width="4" height="9" fill="${b}"/></pattern>`; break;
      case 'dots': body = `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${a}"/><circle cx="5" cy="5" r="2.6" fill="${b}"/><circle cx="0" cy="0" r="1.4" fill="${b}"/><circle cx="10" cy="10" r="1.4" fill="${b}"/></pattern>`; break;
      case 'zigzag': body = `<pattern id="${id}" width="12" height="8" patternUnits="userSpaceOnUse"><rect width="12" height="8" fill="${a}"/><path d="M0,6 L3,2 L6,6 L9,2 L12,6" stroke="${b}" stroke-width="2" fill="none"/></pattern>`; break;
      case 'checker': body = `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${a}"/><rect width="5" height="5" fill="${b}"/><rect x="5" y="5" width="5" height="5" fill="${b}"/></pattern>`; break;
      case 'gold': body = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".35" stop-color="#ffc83c"/><stop offset=".6" stop-color="#c98a00"/><stop offset=".85" stop-color="#ffe28a"/><stop offset="1" stop-color="#b37400"/></linearGradient>`; break;
      case 'rainbow': body = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0" gradientTransform="rotate(${i * 30})">${['#f05478', '#ff8a3d', '#ffc83c', '#3cb371', '#22a6b3', '#7c5cd6'].map((c, k) => `<stop offset="${k / 5}" stop-color="${c}"/>`).join('')}</linearGradient>`; break;
      case 'galaxy': body = `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${['#1b1f4a', '#2a1550', '#0f2d4a'][i]}"/><circle cx="4" cy="4" r="1.3" fill="#fff"/><circle cx="12" cy="9" r=".9" fill="#ffe28a"/><circle cx="7" cy="13" r=".8" fill="#bfe9ff"/><circle cx="13" cy="2" r="2.6" fill="#b14cff" opacity=".5"/></pattern>`; break;
      case 'ice': body = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#bfe9ff"/><stop offset=".7" stop-color="#7fd0f0"/><stop offset="1" stop-color="#e9fbff"/></linearGradient>`; break;
      case 'neon': body = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0" gradientTransform="rotate(${30 + i * 20})"><stop offset="0" stop-color="#ff3cac"/><stop offset=".5" stop-color="#784ba0"/><stop offset="1" stop-color="#2b86c5"/></linearGradient>`; break;
      case 'marble': body = `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${a}"/><path d="M0,6 Q8,2 12,9 T24,8 M0,18 Q6,14 12,20 T24,17" stroke="${b}" stroke-width="1.2" fill="none" opacity=".8"/></pattern>`; break;
      case 'camo': body = `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${a}"/><path d="M2,4 q4,-3 7,1 q2,4 -3,5 q-5,0 -4,-6 Z M12,12 q5,-2 6,3 q0,4 -5,3 q-3,-2 -1,-6 Z" fill="${b}"/></pattern>`; break;
      case 'chrome': body = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#9aa6c2"/><stop offset=".5" stop-color="#4a5470"/><stop offset=".7" stop-color="#cfd6e4"/><stop offset="1" stop-color="#6b7fa6"/></linearGradient>`; break;
      case 'pixels': body = `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${a}"/><rect width="4" height="4" fill="${b}"/><rect x="4" y="4" width="4" height="4" fill="${a}" opacity=".6"/><rect x="4" width="4" height="4" fill="${b}" opacity=".4"/></pattern>`; break;
      case 'stars': body = `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${a}"/><path d="M5,1 l1.2,2.6 2.8,.3 -2.1,1.9 .6,2.8 -2.5,-1.4 -2.5,1.4 .6,-2.8 -2.1,-1.9 2.8,-.3 Z" fill="${b}"/><circle cx="12" cy="12" r="1.3" fill="${b}"/></pattern>`; break;
      case 'glow': body = `<radialGradient id="${id}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="${['#ffe58a', '#7fe0ff', '#ff9ab5'][i]}"/><stop offset="1" stop-color="${['#ff8a3d', '#3a6fc4', '#7c5cd6'][i]}"/></radialGradient>`; break;
      case 'diamonds': body = `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${a}"/><path d="M6,1 L11,6 L6,11 L1,6 Z" fill="${b}"/></pattern>`; break;
      case 'waves': body = `<pattern id="${id}" width="16" height="8" patternUnits="userSpaceOnUse"><rect width="16" height="8" fill="${a}"/><path d="M0,5 Q4,1 8,5 T16,5" stroke="${b}" stroke-width="2" fill="none"/></pattern>`; break;
      case 'flame': body = `<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#d7263d"/><stop offset=".45" stop-color="#ff8a3d"/><stop offset=".8" stop-color="#ffc83c"/><stop offset="1" stop-color="#fff3b0"/></linearGradient>`; break;
    }
    out += body;
  }
  return out;
}

// state: cur / unlocked are positions in the group's own list (groupSkins), not indices into SKINS
function skinState(group) {
  let st;
  try { st = JSON.parse(localStorage.getItem('mm_skins_' + group)) || { cur: 0, unlocked: 1, combos: 0 }; } catch (e) { st = { cur: 0, unlocked: 1, combos: 0 }; }
  const n = groupSkins(group).length;
  if (st.v !== 2) { st.v = 2; st.unlocked = Math.min(st.unlocked || 1, n); st.cur = Math.min(st.cur || 0, st.unlocked - 1); }   // older saves had 9 shared skins
  return st;
}
function saveSkinState(group, st) { try { localStorage.setItem('mm_skins_' + group, JSON.stringify(st)); } catch (e) {} }

// paint the three creatures (els[i]) with the group's skin number `pos`
function applySkin(group, els, pos) {
  const idx = groupSkins(group)[pos] ?? 0;
  let defs = document.getElementById('skin-defs');
  if (!defs) {
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    defs.id = 'skin-defs'; defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.style.position = 'absolute';
    document.body.appendChild(defs);
  }
  const key = `${group}-${idx}`;
  if (!defs.querySelector(`[data-k="${key}"]`)) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    g.setAttribute('data-k', key); g.innerHTML = skinDefs(group, idx); defs.appendChild(g);
  }
  els.forEach((el, i) => {
    el.querySelectorAll('.skin, .skin2').forEach(p => {
      if (!p.dataset.orig) p.dataset.orig = p.getAttribute('fill');
      p.setAttribute('fill', SKINS[idx].kind === 'none' ? p.dataset.orig : `url(#sk-${group}-${idx}-${i})`);
    });
    el.dataset.skin = idx;
  });
}

// one creature was activated (`el` = the one just tapped). With a time window (GROUP_COMBO) the combo fires when all
// three were tapped within the window; otherwise the caller's `allActive` decides.
const threeWord = (group) => (GROUP_COMBO[group] && GROUP_COMBO[group].three) || 'שלושת';   // 'שלוש הציפורים' / 'שלושת הדגים'
const comboSecs = (group) => GROUP_COMBO[group] ? (GROUP_COMBO[group].window / 1000).toString().replace(/\.0$/, '') : '';
function creatureActivated(group, els, allActive, label, el) {
  const st = skinState(group), cfg = GROUP_COMBO[group];
  if (cfg && el) {
    const now = performance.now(); el._tapAt = now;
    allActive = els.every(e => e._tapAt && now - e._tapAt <= cfg.window);
  }
  if (!allActive) {
    if (!st.tip) { st.tip = 1; saveSkinState(group, st); showToast(`💡 טיפ: הפעילו את ${threeWord(group)} ה${label} ${cfg ? `תוך ${comboSecs(group)} שניות` : 'ביחד'} – ותגלו הפתעה!`); }
    return false;
  }
  els.forEach(e => { e._tapAt = 0; });
  const list = groupSkins(group);
  st.combos = (st.combos || 0) + 1;
  const isNew = st.unlocked < list.length;
  if (isNew) { st.unlocked++; st.cur = st.unlocked - 1; }
  else st.cur = 1 + (st.cur % (list.length - 1));       // all unlocked: keep cycling (skip "regular")
  saveSkinState(group, st);
  applySkin(group, els, st.cur);
  els.forEach(e => { e.classList.remove('combo-flash'); void e.offsetWidth; e.classList.add('combo-flash'); });
  Sound.win(); if (typeof confetti === 'function') confetti(90);
  const have = Math.min(st.unlocked, list.length) - 1, total = list.length - 1;
  const btn = document.getElementById('skinBtn'); if (btn) btn.textContent = `🎨 סקינים ${have}/${total}`;
  const name = SKINS[list[st.cur]].name;
  showToast(isNew
    ? `🎉 קומבו! ה${label} קיבלו סקין חדש: <b>${name}</b><br><small>אספתם ${have} מתוך ${total} סקינים</small>`
    : `🎉 קומבו! סקין: <b>${name}</b><br><small>אספתם את כל ${total} הסקינים! 🏆</small>`, 3600);
  return true;
}

function showToast(html, ms = 3000) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, ms);
}

// a small button on the home screen: shows the collection and lets the child switch between unlocked skins
function skinButtonHTML(group) {
  const st = skinState(group), n = groupSkins(group).length, total = n - 1;
  return `<button class="btn ghost skin-btn" id="skinBtn" data-group="${group}">🎨 סקינים ${Math.min(st.unlocked, n) - 1}/${total}</button>`;
}
function bindSkinButton(group, getEls, label) {
  const b = document.getElementById('skinBtn'); if (!b) return;
  b.onclick = () => {
    const st = skinState(group);
    if (st.unlocked <= 1) { showToast(`🔒 עוד אין סקינים. הפעילו את ${threeWord(group)} ה${label} ${GROUP_COMBO[group] ? `תוך ${comboSecs(group)} שניות` : 'ביחד'} כדי לזכות בסקין ראשון!`); return; }
    st.cur = (st.cur + 1) % st.unlocked; saveSkinState(group, st);
    applySkin(group, getEls(), st.cur); Sound.pop();
    showToast(`🎨 סקין: <b>${SKINS[groupSkins(group)[st.cur]].name}</b>`, 1600);
  };
}

// ===== accessories for the joke tellers (mole in part 1, bunny in part 2, alien in part 3) =====
// Tap the character fast (5 quick taps) -> it unlocks and wears the next accessory.
// Each accessory is SVG drawn in the character's own viewBox; it goes into <g class="acc"> inside its SVG.
const ACCESSORIES = {
  mole: [ // viewBox 0 0 120 100 – eyes at (46,54) & (74,54), nose (60,66)
    { name: 'משקפי שמש', svg: `<rect x="34" y="47" width="22" height="14" rx="5" fill="#2d3454"/><rect x="64" y="47" width="22" height="14" rx="5" fill="#2d3454"/><path d="M56,52 h8" stroke="#2d3454" stroke-width="3"/><path d="M38,50 l6,0" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M68,50 l6,0" stroke="#fff" stroke-width="2" opacity=".6"/>` },
    { name: 'עניבת פרפר', svg: `<path d="M60,93 L44,85 L44,101 Z M60,93 L76,85 L76,101 Z" fill="#f05478" stroke="#2d3454" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="93" r="4.5" fill="#ffc83c" stroke="#2d3454" stroke-width="2"/>` },
    { name: 'שפם', svg: `<path d="M60,74 q-8,-6 -16,0 q-6,5 -12,-1 q6,10 16,6 q8,-3 12,-5 q4,2 12,5 q10,4 16,-6 q-6,6 -12,1 q-8,-6 -16,0 Z" fill="#3b2a20"/>` },
    { name: 'כתר', svg: `<path d="M34,14 L40,-6 L50,8 L60,-10 L70,8 L80,-6 L86,14 Z" fill="#ffc83c" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="4" r="3.5" fill="#f05478"/><circle cx="44" cy="8" r="2.5" fill="#22a6b3"/><circle cx="76" cy="8" r="2.5" fill="#22a6b3"/>` },
    { name: 'כובע מסיבה', svg: `<path d="M60,-26 L44,10 L76,10 Z" fill="#7c5cd6" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><path d="M53,-10 l13,5 M49,0 l20,6" stroke="#ffc83c" stroke-width="3"/><circle cx="60" cy="-27" r="5" fill="#f05478" stroke="#2d3454" stroke-width="2"/>` }
  ],
  bunny: [ // viewBox 0 0 200 240 – eyes at (86,80) & (114,80), nose (100,93), head centre (100,84)
    { name: 'משקפי שמש', svg: `<rect x="73" y="72" width="24" height="15" rx="6" fill="#2d3454"/><rect x="103" y="72" width="24" height="15" rx="6" fill="#2d3454"/><path d="M97,77 h6" stroke="#2d3454" stroke-width="3"/><path d="M77,75 h7 M107,75 h7" stroke="#fff" stroke-width="2" opacity=".6"/>` },
    { name: 'עניבת פרפר', svg: `<path d="M100,123 L82,114 L82,132 Z M100,123 L118,114 L118,132 Z" fill="#f05478" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="123" r="5" fill="#ffc83c" stroke="#2d3454" stroke-width="2"/>` },
    { name: 'שפם', svg: `<path d="M100,99 q-8,-6 -16,0 q-6,5 -12,-1 q6,10 16,6 q8,-3 12,-5 q4,2 12,5 q10,4 16,-6 q-6,6 -12,1 q-8,-6 -16,0 Z" fill="#8a7d72"/>` },
    { name: 'כתר', svg: `<path d="M82,58 L86,40 L94,52 L100,36 L106,52 L114,40 L118,58 Z" fill="#ffc83c" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="49" r="3" fill="#f05478"/>` },
    { name: 'כובע מסיבה', svg: `<path d="M100,24 L88,56 L112,56 Z" fill="#3cb371" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><path d="M95,38 l10,4 M92,48 l16,5" stroke="#ffc83c" stroke-width="3"/><circle cx="100" cy="23" r="4.5" fill="#f05478" stroke="#2d3454" stroke-width="2"/>` }
  ],
  robot: [ // viewBox 0 0 140 160 – helmet top y≈0-22, eyes at (56,41) (84,41), mouth y≈58, chest y≈64-130
    { name: 'משקפי שמש', svg: `<rect x="44" y="30" width="24" height="20" rx="6" fill="#2d3454"/><rect x="72" y="30" width="24" height="20" rx="6" fill="#2d3454"/><path d="M68,38 h4" stroke="#2d3454" stroke-width="4"/><path d="M48,34 h7 M76,34 h7" stroke="#fff" stroke-width="2" opacity=".6"/>` },
    { name: 'עניבת פרפר', svg: `<path d="M70,72 L52,63 L52,81 Z M70,72 L88,63 L88,81 Z" fill="#f05478" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><circle cx="70" cy="72" r="5" fill="#ffc83c" stroke="#2d3454" stroke-width="2"/>` },
    { name: 'שפם', svg: `<path d="M70,54 q-8,-6 -16,0 q-6,5 -12,-1 q6,10 16,6 q8,-3 12,-5 q4,2 12,5 q10,4 16,-6 q-6,6 -12,1 q-8,-6 -16,0 Z" fill="#3b2a20"/>` },
    { name: 'כתר', svg: `<path d="M44,14 L48,-8 L58,6 L70,-12 L82,6 L92,-8 L96,14 Z" fill="#ffc83c" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><circle cx="70" cy="2" r="4" fill="#f05478"/>` },
    { name: 'כובע מסיבה', svg: `<path d="M70,-34 L54,8 L86,8 Z" fill="#7c5cd6" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><path d="M64,-14 l12,4 M60,-2 l20,6" stroke="#ffc83c" stroke-width="3"/><circle cx="70" cy="-35" r="5" fill="#f05478" stroke="#2d3454" stroke-width="2"/>` }
  ],
  cat: [ // viewBox 0 0 140 160 – eyes at (56,58) (84,58), nose (70,72), hard hat y≈20-44, overalls y≈96-122
    { name: 'משקפי שמש', svg: `<rect x="44" y="50" width="24" height="17" rx="6" fill="#2d3454"/><rect x="72" y="50" width="24" height="17" rx="6" fill="#2d3454"/><path d="M68,57 h4" stroke="#2d3454" stroke-width="4"/><path d="M48,54 h7 M76,54 h7" stroke="#fff" stroke-width="2" opacity=".6"/>` },
    { name: 'עניבת פרפר', svg: `<path d="M70,92 L54,84 L54,100 Z M70,92 L86,84 L86,100 Z" fill="#f05478" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><circle cx="70" cy="92" r="4.5" fill="#ffc83c" stroke="#2d3454" stroke-width="2"/>` },
    { name: 'פעמון', svg: `<path d="M44,92 Q70,102 96,92" stroke="#f05478" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="70" cy="101" r="7" fill="#ffc83c" stroke="#2d3454" stroke-width="2.5"/><path d="M66,103 h8" stroke="#2d3454" stroke-width="2"/>` },
    { name: 'כתר', svg: `<path d="M48,22 L52,0 L61,14 L70,-4 L79,14 L88,0 L92,22 Z" fill="#ffc83c" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><circle cx="70" cy="10" r="4" fill="#f05478"/>` },
    { name: 'כובע מסיבה', svg: `<path d="M70,-28 L56,18 L84,18 Z" fill="#3cb371" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><path d="M64,-8 l12,4 M60,6 l20,6" stroke="#ffc83c" stroke-width="3"/><circle cx="70" cy="-29" r="5" fill="#f05478" stroke="#2d3454" stroke-width="2"/>` }
  ],
  alien: [ // viewBox 0 0 140 160 – three eyes at (48,64) (70,54) (92,64), mouth y≈88, top of head y≈26
    { name: 'משקפי שמש', svg: `<rect x="34" y="56" width="26" height="16" rx="6" fill="#2d3454"/><rect x="57" y="44" width="26" height="18" rx="6" fill="#2d3454"/><rect x="80" y="56" width="26" height="16" rx="6" fill="#2d3454"/><path d="M38,59 h7 M61,47 h7 M84,59 h7" stroke="#fff" stroke-width="2" opacity=".6"/>` },
    { name: 'עניבת פרפר', svg: `<path d="M70,106 L52,97 L52,115 Z M70,106 L88,97 L88,115 Z" fill="#f05478" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><circle cx="70" cy="106" r="5" fill="#ffc83c" stroke="#2d3454" stroke-width="2"/>` },
    { name: 'שפם', svg: `<path d="M70,82 q-8,-6 -16,0 q-6,5 -12,-1 q6,10 16,6 q8,-3 12,-5 q4,2 12,5 q10,4 16,-6 q-6,6 -12,1 q-8,-6 -16,0 Z" fill="#3b2a20"/>` },
    { name: 'כתר', svg: `<path d="M50,34 L54,14 L62,28 L70,10 L78,28 L86,14 L90,34 Z" fill="#ffc83c" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><circle cx="70" cy="24" r="3.5" fill="#f05478"/>` },
    { name: 'כובע מסיבה', svg: `<path d="M70,-6 L56,32 L84,32 Z" fill="#7c5cd6" stroke="#2d3454" stroke-width="3" stroke-linejoin="round"/><path d="M64,12 l12,4 M60,24 l20,6" stroke="#ffc83c" stroke-width="3"/><circle cx="70" cy="-7" r="5" fill="#f05478" stroke="#2d3454" stroke-width="2"/>` }
  ]
};
function accState(ch) { try { return JSON.parse(localStorage.getItem('mm_acc_' + ch)) || { unlocked: 0, cur: -1 }; } catch (e) { return { unlocked: 0, cur: -1 }; } }
function saveAccState(ch, st) { try { localStorage.setItem('mm_acc_' + ch, JSON.stringify(st)); } catch (e) {} }
function applyAcc(ch, el) {
  const g = el.querySelector('.acc'); if (!g) return;
  const st = accState(ch);
  g.innerHTML = st.cur >= 0 ? ACCESSORIES[ch][st.cur].svg : '';
}
// call on every tap; returns true when the tap was a "fast tap" (so the caller should not tell a joke)
const _taps = {};
function accTap(ch, el, label, got = 'קיבל') {
  const now = performance.now(), t = _taps[ch] || { n: 0, last: 0 };
  t.n = now - t.last < 550 ? t.n + 1 : 1; t.last = now; _taps[ch] = t;
  if (t.n < 2) return false;
  el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');
  if (t.n === 3) showToast('👆👆👆 עוד קצת…', 900);
  if (t.n >= 5) {
    t.n = 0;
    const st = accState(ch), list = ACCESSORIES[ch];
    const isNew = st.unlocked < list.length;
    if (isNew) { st.unlocked++; st.cur = st.unlocked - 1; } else st.cur = (st.cur + 1) % list.length;
    saveAccState(ch, st); applyAcc(ch, el);
    Sound.win(); if (typeof confetti === 'function') confetti(50);
    showToast(isNew ? `🎁 ${label} ${got} ${list[st.cur].name}!<br><small>אספתם ${st.unlocked} מתוך ${list.length} אביזרים</small>`
                    : `✨ ${label}: ${list[st.cur].name}`, 3000);
  }
  return true;
}
// after a few jokes, hint once that fast tapping does something
function accHint(ch, jokesHeard, label) {
  const k = 'mm_acc_tip_' + ch;
  try { if (jokesHeard >= 3 && !localStorage.getItem(k)) { localStorage.setItem(k, '1'); setTimeout(() => showToast(`💡 טיפ: לחצו מהר־מהר על ${label} – ותגלו הפתעה!`, 3400), 4200); } } catch (e) {}
}
