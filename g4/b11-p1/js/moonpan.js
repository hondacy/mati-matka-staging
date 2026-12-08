// ===== כיתה ד' ספר 11 חלק 1 – the moon tour as part of the background =====
// The base map is one panel in a circular horizontal strip: dragging sideways shows a continuous moon (no missions,
// no alien) and wraps around back to the base. Small pictures of the other places on the Moon sit on the crater
// background; only tapping one opens its card with the big, detailed picture (Beresheet, Lunokhod 1, Apollo 11, ...).
// Panels and pictures are drawn only when they come near the screen (IntersectionObserver), one per frame.

// the moon panels after the base, going right (the strip wraps, so the last one is also just left of the base)
const PAN_PANELS = [['beresheet', 'apollo11'], ['tycho', 'change4'], ['southpole', 'lunokhod']];
const THUMB_POS = [[[28, 36], [70, 70]], [[68, 34], [30, 68]], [[30, 38], [68, 72]]];   // % inside the visible window

function seedRand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const INK = '#2d3454';

// ---------- flags (local box 0..90 x 0..60), waving with an animated outline ----------
const FLAG_W = 90, FLAG_H = 60;
function starPts(cx, cy, R, r, n = 5, rot = -90) {
  let p = [];
  for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R; p.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`); }
  return p.join(' ');
}
const FLAGS = {
  il: `<rect width="90" height="60" fill="#fff"/><rect y="7" width="90" height="8" fill="#0038b8"/><rect y="45" width="90" height="8" fill="#0038b8"/>
       <polygon points="45,19 54.5,35.5 35.5,35.5" fill="none" stroke="#0038b8" stroke-width="2.6"/><polygon points="45,41 54.5,24.5 35.5,24.5" fill="none" stroke="#0038b8" stroke-width="2.6"/>`,
  su: `<rect width="90" height="60" fill="#cc0000"/>
       <polygon points="${starPts(16, 8, 4.6, 1.8)}" fill="none" stroke="#ffd700" stroke-width="1.2"/>
       <path d="M9,26 A9,9 0 1 0 24,18 A7,7 0 1 1 11,25 Z" fill="#ffd700"/><path d="M11,16 L23,28" stroke="#ffd700" stroke-width="2.6"/><path d="M9,18 l4,-4 l3,3 l-4,4 Z" fill="#ffd700"/>`,
  us: `${Array.from({ length: 13 }, (_, i) => `<rect y="${(i * 60 / 13).toFixed(2)}" width="90" height="${(60 / 13 + .2).toFixed(2)}" fill="${i % 2 ? '#fff' : '#b22234'}"/>`).join('')}
       <rect width="38" height="32" fill="#3c3b6e"/>${Array.from({ length: 20 }, (_, i) => `<circle cx="${4 + (i % 5) * 7.5 + (Math.floor(i / 5) % 2) * 3}" cy="${4 + Math.floor(i / 5) * 7.5}" r="1.4" fill="#fff"/>`).join('')}`,
  cn: `<rect width="90" height="60" fill="#de2910"/><polygon points="${starPts(16, 16, 10, 4)}" fill="#ffde00"/>
       ${[[31, 6], [37, 12], [37, 21], [31, 27]].map(([x, y]) => `<polygon points="${starPts(x, y, 3.3, 1.3)}" fill="#ffde00"/>`).join('')}`,
  in: `<rect width="90" height="20" fill="#ff9933"/><rect y="20" width="90" height="20" fill="#fff"/><rect y="40" width="90" height="20" fill="#138808"/>
       <circle cx="45" cy="30" r="8" fill="none" stroke="#000080" stroke-width="1.6"/>${Array.from({ length: 12 }, (_, i) => `<line x1="45" y1="30" x2="${(45 + 8 * Math.cos(i * Math.PI / 6)).toFixed(1)}" y2="${(30 + 8 * Math.sin(i * Math.PI / 6)).toFixed(1)}" stroke="#000080" stroke-width=".8"/>`).join('')}`
};
function flag(uid, code, x, y, pole = 120, s = 1) {
  const W = FLAG_W, H = FLAG_H, A = `M0,0 C30,-6 60,6 ${W},0 L${W},${H} C60,${H + 6} 30,${H - 6} 0,${H} Z`, B = `M0,0 C30,6 60,-6 ${W},0 L${W},${H} C60,${H - 6} 30,${H + 6} 0,${H} Z`;
  return `<g transform="translate(${x},${y}) scale(${s})">
    <line x1="0" y1="-4" x2="0" y2="${pole}" stroke="#d9dde6" stroke-width="3.5"/><line x1="0" y1="-4" x2="0" y2="${pole}" stroke="${INK}" stroke-width="1.2" opacity=".5"/>
    <line x1="0" y1="-1" x2="${W + 2}" y2="-1" stroke="#d9dde6" stroke-width="2.5"/>
    <clipPath id="fc-${uid}"><path d="${A}"><animate attributeName="d" dur="2.6s" repeatCount="indefinite" values="${A};${B};${A}"/></path></clipPath>
    <g clip-path="url(#fc-${uid})">${FLAGS[code]}
      <path d="${A}" fill="url(#fshade-${uid})" opacity=".35"><animate attributeName="d" dur="2.6s" repeatCount="indefinite" values="${A};${B};${A}"/></path></g>
    <linearGradient id="fshade-${uid}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".3" stop-color="#000" stop-opacity=".5"/><stop offset=".55" stop-color="#fff" stop-opacity=".4"/><stop offset=".8" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
  </g>`;
}

// ---------- a detailed moon backdrop for a site picture (viewBox 0 0 400 600, horizon ~y 300) ----------
function backdrop(uid, seed, { earth = true, dark = false, milky = false, sunLow = false } = {}) {
  const r = seedRand(seed);
  let stars = '';
  for (let i = 0; i < 70; i++) stars += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 280).toFixed(0)}" r="${(0.4 + r() * 1.4).toFixed(1)}" fill="#fff" opacity="${(0.35 + r() * 0.65).toFixed(2)}"/>`;
  let craters = '';
  for (let i = 0; i < 16; i++) {
    const y = 315 + r() * 270, depth = (y - 300) / 300, w = (10 + r() * 34) * (0.5 + depth * 1.4), x = r() * 400;
    craters += `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)})"><ellipse rx="${(w * 1.08).toFixed(1)}" ry="${(w * .36).toFixed(1)}" fill="#e2ded6" opacity=".7"/>
      <ellipse rx="${w.toFixed(1)}" ry="${(w * .32).toFixed(1)}" fill="url(#cr-${uid})"/><ellipse cy="${(-w * .05).toFixed(1)}" rx="${(w * .8).toFixed(1)}" ry="${(w * .2).toFixed(1)}" fill="#8f8a80" opacity=".35"/></g>`;
  }
  let pebbles = '';
  for (let i = 0; i < 40; i++) { const y = 305 + r() * 290, s = 0.6 + (y - 300) / 90; pebbles += `<ellipse cx="${(r() * 400).toFixed(0)}" cy="${y.toFixed(0)}" rx="${(s * (1 + r())).toFixed(1)}" ry="${(s * .6).toFixed(1)}" fill="${r() < .5 ? '#7d786e' : '#efece6'}" opacity=".8"/>`; }
  const g1 = dark ? '#77726a' : '#d6d2ca', g2 = dark ? '#3d3a35' : '#9d988e';
  return `<defs>
      <linearGradient id="gr-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></linearGradient>
      <radialGradient id="cr-${uid}" cx=".55" cy=".35" r=".7"><stop offset="0" stop-color="#6f6a61"/><stop offset=".7" stop-color="#a39e94"/><stop offset="1" stop-color="#c9c5bd"/></radialGradient>
      <radialGradient id="ea-${uid}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#6fc0ff"/><stop offset="1" stop-color="#1c4fb0"/></radialGradient>
      <filter id="soft-${uid}"><feGaussianBlur stdDeviation="3"/></filter>
    </defs>
    <rect width="400" height="600" fill="#05070f"/>
    ${milky ? '<path d="M-20,230 Q160,60 420,20 L420,90 Q170,120 -20,290 Z" fill="#9fb4ff" opacity=".12" filter="url(#soft-' + uid + ')"/>' : ''}
    ${stars}
    ${earth ? `<circle cx="318" cy="78" r="34" fill="url(#ea-${uid})"/><path d="M296,66 q14,-10 30,-3 q10,8 6,18 q-16,2 -26,-6 q-12,0 -10,-9 Z M318,96 q12,-4 20,6 q-4,10 -18,8 Z" fill="#45b36b"/><path d="M288,92 q30,8 60,-6" stroke="#fff" stroke-width="5" opacity=".45" fill="none" stroke-linecap="round"/><circle cx="318" cy="78" r="38" fill="none" stroke="#7fe0ff" stroke-width="3" opacity=".35"/>` : ''}
    ${sunLow ? `<circle cx="20" cy="300" r="60" fill="#fff6d0" opacity=".25" filter="url(#soft-${uid})"/>` : ''}
    <path d="M0,300 Q60,288 140,296 T280,292 T400,298 L400,600 L0,600 Z" fill="url(#gr-${uid})"/>
    <path d="M0,300 Q60,288 140,296 T280,292 T400,298" fill="none" stroke="#efece6" stroke-width="2" opacity=".6"/>
    ${craters}${pebbles}`;
}
const shadow = (cx, cy, rx, ry = rx * .22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity=".28"/>`;

// ---------- the detailed site pictures ----------
const SITE_ART = {
  beresheet: (u) => `${backdrop(u, 31)}
    <!-- the impact scar and the crashed Beresheet, with the flag still flying above it -->
    <ellipse cx="200" cy="452" rx="150" ry="40" fill="#8a857b" opacity=".55"/><ellipse cx="200" cy="456" rx="110" ry="26" fill="#6f6a61" opacity=".6"/>
    ${Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return `<path d="M${200 + 100 * Math.cos(a)},${456 + 24 * Math.sin(a)} L${200 + 175 * Math.cos(a)},${456 + 48 * Math.sin(a)}" stroke="#4e4a44" stroke-width="2" opacity=".35"/>`; }).join('')}
    ${shadow(205, 470, 92)}
    <g transform="translate(205,440) rotate(-24)">
      <rect x="-70" y="-34" width="140" height="58" rx="10" fill="#c9ced8" stroke="${INK}" stroke-width="3"/>
      <rect x="-64" y="-28" width="58" height="46" fill="#e0b24a" stroke="${INK}" stroke-width="2"/>
      <path d="M-64,-16 l58,8 M-64,0 l58,-6 M-40,-28 l6,46" stroke="#b5892a" stroke-width="2"/>
      <rect x="4" y="-28" width="60" height="46" fill="#2c4a8f" stroke="${INK}" stroke-width="2"/>
      <path d="M24,-28 v46 M44,-28 v46 M4,-12 h60 M4,4 h60" stroke="#7fa6e6" stroke-width="1.5"/>
      <circle cx="-20" cy="-46" r="16" fill="#8a8f9c" stroke="${INK}" stroke-width="3"/><circle cx="-20" cy="-46" r="7" fill="#5c6170"/>
      <path d="M-62,24 l-22,30 M60,24 l14,18 l-20,10" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
      <circle cx="-86" cy="56" r="7" fill="#8a8f9c" stroke="${INK}" stroke-width="2.5"/>
      <g transform="translate(-58,-30) rotate(8)"><rect width="46" height="16" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.5"/><text x="23" y="11.5" text-anchor="middle" font-size="8" font-weight="800" fill="#0038b8" font-family="Arial">עם ישראל חי</text></g>
    </g>
    <path d="M70,470 l14,-8 l6,10 Z M330,486 l18,-4 l-4,12 Z M120,500 l10,4 l-8,6 Z M300,440 l8,-10 l6,8 Z" fill="#c9ced8" stroke="${INK}" stroke-width="2"/>
    <rect x="262" y="496" width="20" height="10" fill="#e0b24a" stroke="${INK}" stroke-width="2" transform="rotate(25 272 501)"/>
    ${flag(u, 'il', 300, 292, 150)}
    ${shadow(300, 444, 14, 4)}`,

  lunokhod: (u) => `${backdrop(u, 47)}
    <!-- Lunokhod 1, standing still for 50+ years under a thin layer of moon dust -->
    <path d="M10,560 q120,-60 200,-110" stroke="#8a857b" stroke-width="16" stroke-dasharray="6 9" opacity=".55" fill="none"/>
    <path d="M40,580 q120,-60 200,-110" stroke="#8a857b" stroke-width="16" stroke-dasharray="6 9" opacity=".55" fill="none"/>
    ${shadow(205, 488, 130, 26)}
    <g transform="translate(205,440)">
      <!-- the round solar lid, opened up behind the body -->
      <g transform="translate(70,-30) rotate(34)"><ellipse cx="-80" cy="0" rx="82" ry="30" fill="#2c4a8f" stroke="${INK}" stroke-width="3"/>
        ${[-130, -105, -80, -55, -30].map(x => `<line x1="${x}" y1="-24" x2="${x}" y2="24" stroke="#7fa6e6" stroke-width="1.5"/>`).join('')}
        <ellipse cx="-80" cy="-6" rx="60" ry="12" fill="#cbbfa8" opacity=".4"/></g>
      <line x1="70" y1="-30" x2="70" y2="-34" stroke="${INK}" stroke-width="4"/>
    </g>
    <g transform="translate(205,440)">
      ${[-96, -56, -16, 24, 64, 104].map((x, i) => `<g transform="translate(${x - 4},40)"><circle r="20" fill="#3b3f4d" stroke="${INK}" stroke-width="3"/>${[0, 1, 2, 3, 4, 5].map(k => `<line x1="0" y1="0" x2="${(18 * Math.cos(k * 1.047)).toFixed(1)}" y2="${(18 * Math.sin(k * 1.047)).toFixed(1)}" stroke="#8a8f9c" stroke-width="2"/>`).join('')}<circle r="5" fill="#9aa6c2"/></g>`).join('')}
      <path d="M-110,28 Q-110,-30 0,-34 Q110,-30 110,28 Z" fill="#b8c2d6" stroke="${INK}" stroke-width="3.5"/>
      <path d="M-104,0 h208" stroke="#8592ad" stroke-width="2"/>
      <circle cx="-74" cy="-6" r="8" fill="#2d3454"/><circle cx="-50" cy="-8" r="8" fill="#2d3454"/><circle cx="-72" cy="-8" r="2.5" fill="#9fd3f0"/><circle cx="-48" cy="-10" r="2.5" fill="#9fd3f0"/>
      <line x1="60" y1="-30" x2="80" y2="-86" stroke="${INK}" stroke-width="3"/><circle cx="80" cy="-88" r="4" fill="#f05478"/>
      <path d="M-30,-34 l-6,-44 M-36,-78 l-10,-6 M-36,-78 l10,-6" stroke="${INK}" stroke-width="2.5" fill="none"/>
      <!-- moon dust settled on top -->
      <path d="M-104,-6 Q-60,-26 0,-28 Q60,-26 104,-6 Q60,-18 0,-20 Q-60,-18 -104,-6 Z" fill="#cbbfa8" opacity=".75"/>
      <path d="M-110,24 Q0,10 110,24 L110,30 Q0,20 -110,30 Z" fill="#cbbfa8" opacity=".55"/>
      ${Array.from({ length: 40 }, (_, i) => { const rr = seedRand(90 + i)(); return `<circle cx="${(-100 + ((i * 37) % 200)).toFixed(0)}" cy="${(-28 + ((i * 13) % 56)).toFixed(0)}" r="${(0.8 + rr * 1.6).toFixed(1)}" fill="#d9ceb8" opacity=".85"/>`; }).join('')}
    </g>
    ${flag(u, 'su', 300, 300, 160)}
    ${shadow(300, 462, 14, 4)}`,

  apollo11: (u) => `${backdrop(u, 11)}
    <!-- Apollo 11: the descent stage that stayed on the Moon, the flag and the first footprints -->
    ${shadow(180, 468, 120, 24)}
    <g transform="translate(180,420)">
      ${[[-96, 52], [96, 52], [-56, 40], [56, 40]].map(([x, y]) => `<line x1="${x * .6}" y1="0" x2="${x}" y2="${y}" stroke="${INK}" stroke-width="5"/><ellipse cx="${x}" cy="${y + 2}" rx="14" ry="5" fill="#c9ced8" stroke="${INK}" stroke-width="2.5"/>`).join('')}
      <path d="M-72,-50 L72,-50 L84,0 L-84,0 Z" fill="#e8b43a" stroke="${INK}" stroke-width="3.5"/>
      <path d="M-72,-50 L-84,0 M-24,-50 l-6,50 M24,-50 l6,50 M72,-50 L84,0 M-78,-25 h156" stroke="#b5892a" stroke-width="2"/>
      <path d="M-60,-38 q20,6 40,-4 M10,-30 q24,8 50,-2" stroke="#fff3c4" stroke-width="3" opacity=".7" fill="none"/>
      <rect x="-30" y="-16" width="60" height="14" fill="#c9ced8" stroke="${INK}" stroke-width="2"/>
      <text x="0" y="-5.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="${INK}" font-family="Arial">HERE MEN FROM THE PLANET EARTH</text>
      <path d="M0,58 L0,74" stroke="${INK}" stroke-width="3"/><path d="M-18,74 h36" stroke="${INK}" stroke-width="3"/>
    </g>
    ${Array.from({ length: 9 }, (_, i) => `<g transform="translate(${236 + i * 17},${520 - i * 9 - (i % 2) * 10}) rotate(-30)"><rect x="-6" y="-11" width="12" height="22" rx="5" fill="#8a857b"/>${[-6, -2, 2, 6].map(y => `<line x1="-5" y1="${y}" x2="5" y2="${y}" stroke="#6f6a61" stroke-width="1.6"/>`).join('')}</g>`).join('')}
    <g transform="translate(70,520)"><rect x="-16" y="-14" width="32" height="20" fill="#c9ced8" stroke="${INK}" stroke-width="2.5"/><path d="M-16,-14 l-14,-16 h28 l2,16" fill="#2c4a8f" stroke="${INK}" stroke-width="2"/></g>
    ${flag(u, 'us', 300, 318, 150)}
    ${shadow(300, 470, 14, 4)}`,

  tycho: (u) => `${backdrop(u, 77, { earth: true })}
    <!-- Tycho seen from its rim: a huge bowl with a central peak and bright rays -->
    ${Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2 + .1; return `<path d="M200,428 L${(200 + 360 * Math.cos(a)).toFixed(0)},${Math.max(302, 428 + 190 * Math.sin(a)).toFixed(0)}" stroke="#fbf8f2" stroke-width="${3 + (i % 4) * 3}" stroke-linecap="round" opacity=".3"/>`; }).join('')}
    <ellipse cx="200" cy="420" rx="190" ry="70" fill="#efece6"/>
    <ellipse cx="200" cy="428" rx="170" ry="58" fill="url(#cr-${u})"/>
    <path d="M40,430 Q200,520 360,430" stroke="#5c5850" stroke-width="10" fill="none" opacity=".35"/>
    <path d="M60,418 q40,-14 60,0 q30,-16 60,-2 q30,-14 60,0 q30,-12 60,4" stroke="#8a857b" stroke-width="3" fill="none" opacity=".6"/>
    <path d="M170,440 L190,404 L200,412 L212,398 L232,440 Z" fill="#d9d6cf" stroke="#6f6a61" stroke-width="2.5"/>
    <path d="M190,404 L198,440 M212,398 L214,440" stroke="#a39e94" stroke-width="2"/>
    ${[[70, 520, 18], [330, 540, 24], [130, 565, 12], [270, 575, 14]].map(([x, y, s]) => `<path d="M${x - s},${y} q${s / 2},-${s * 1.1} ${s},-${s * .9} q${s * .7},0 ${s},${s * .9} Z" fill="#a39e94" stroke="#6f6a61" stroke-width="2"/>${shadow(x + s * .4, y + 2, s * 1.1, s * .25)}`).join('')}
    `,

  southpole: (u) => `${backdrop(u, 23, { dark: true, sunLow: true })}
    <!-- the south pole: a crater the Sun never reaches, with ice, and India's Vikram lander with the Pragyan rover -->
    <ellipse cx="150" cy="430" rx="150" ry="52" fill="#15182a"/>
    <ellipse cx="150" cy="434" rx="130" ry="40" fill="#0c0e1a"/>
    ${Array.from({ length: 12 }, (_, i) => { const x = 60 + i * 15, y = 425 + (i % 3) * 8; return `<path d="M${x},${y} l5,-11 l5,11 l-5,5 Z" fill="#bfe9ff" opacity=".9"/><path d="M${x + 2},${y - 2} l3,-6" stroke="#fff" stroke-width="1.2"/>`; }).join('')}
    <ellipse cx="150" cy="420" rx="90" ry="16" fill="#7fe0ff" opacity=".12"/>
    ${shadow(300, 470, 60, 12)}
    <g transform="translate(300,440)">
      <path d="M-34,0 L-50,26 M34,0 L50,26 M-14,4 L-20,28 M14,4 L20,28" stroke="${INK}" stroke-width="4"/>
      <rect x="-40" y="-40" width="80" height="42" rx="4" fill="#e8b43a" stroke="${INK}" stroke-width="3"/>
      <path d="M-40,-20 h80 M-14,-40 v42 M14,-40 v42" stroke="#b5892a" stroke-width="2"/>
      <rect x="-46" y="-66" width="92" height="22" fill="#2c4a8f" stroke="${INK}" stroke-width="2.5"/><path d="M-23,-66 v22 M0,-66 v22 M23,-66 v22" stroke="#7fa6e6" stroke-width="1.5"/>
      <path d="M40,-6 L66,26" stroke="#8a8f9c" stroke-width="5"/>
    </g>
    <g transform="translate(240,500)"><rect x="-16" y="-10" width="32" height="12" rx="3" fill="#d9dde6" stroke="${INK}" stroke-width="2"/><rect x="-18" y="-18" width="36" height="7" fill="#2c4a8f" stroke="${INK}" stroke-width="1.5"/>${[-12, 0, 12].map(x => `<circle cx="${x}" cy="5" r="4" fill="${INK}"/>`).join('')}</g>
    ${flag(u, 'in', 350, 316, 140, .8)}`,

  change4: (u) => `${backdrop(u, 4, { earth: false, milky: true })}
    <!-- the far side: no Earth in the sky. China's Chang'e 4 lander and the Yutu-2 rover -->
    ${shadow(170, 470, 90, 16)}
    <g transform="translate(170,440)">
      <path d="M-34,0 L-50,28 M34,0 L50,28" stroke="${INK}" stroke-width="4"/>
      <rect x="-38" y="-46" width="76" height="48" rx="4" fill="#e8b43a" stroke="${INK}" stroke-width="3"/>
      <path d="M-38,-22 h76 M-12,-46 v48 M14,-46 v48" stroke="#b5892a" stroke-width="2"/>
      <g transform="rotate(-10 -38 -40)"><rect x="-108" y="-52" width="68" height="24" fill="#2c4a8f" stroke="${INK}" stroke-width="2.5"/><path d="M-91,-52 v24 M-74,-52 v24 M-57,-52 v24" stroke="#7fa6e6" stroke-width="1.5"/></g>
      <g transform="rotate(10 38 -40)"><rect x="40" y="-52" width="68" height="24" fill="#2c4a8f" stroke="${INK}" stroke-width="2.5"/><path d="M57,-52 v24 M74,-52 v24 M91,-52 v24" stroke="#7fa6e6" stroke-width="1.5"/></g>
      <path d="M0,-46 v-18" stroke="${INK}" stroke-width="3"/><path d="M-14,-74 Q0,-58 14,-74 Z" fill="#e9eef7" stroke="${INK}" stroke-width="2"/>
    </g>
    <path d="M250,540 q20,-30 40,-48" stroke="#8a857b" stroke-width="10" stroke-dasharray="5 7" opacity=".6" fill="none"/>
    <g transform="translate(300,486)">
      ${[-20, 0, 20].map(x => `<circle cx="${x}" cy="16" r="8" fill="${INK}"/><circle cx="${x}" cy="16" r="3" fill="#9aa6c2"/>`).join('')}
      <rect x="-26" y="-6" width="52" height="18" rx="4" fill="#f3f0ea" stroke="${INK}" stroke-width="2.5"/>
      <g transform="rotate(-15 -26 -6)"><rect x="-60" y="-14" width="34" height="10" fill="#2c4a8f" stroke="${INK}" stroke-width="2"/></g>
      <g transform="rotate(15 26 -6)"><rect x="26" y="-14" width="34" height="10" fill="#2c4a8f" stroke="${INK}" stroke-width="2"/></g>
      <path d="M10,-6 v-16" stroke="${INK}" stroke-width="2.5"/><rect x="4" y="-30" width="14" height="9" rx="2" fill="#d9dde6" stroke="${INK}" stroke-width="2"/>
    </g>
    ${flag(u, 'cn', 60, 320, 140, .8)}`
};

// ---------- the continuous moon: a detailed crater field per panel (viewBox 0 0 400 1400, like the base) ----------
function craterField(k) {
  const r = seedRand(501 + k * 131); let out = '', stars = '';
  for (let i = 0; i < 80; i++) stars += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 400).toFixed(0)}" r="${(0.5 + r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
  for (let i = 0; i < 55; i++) {
    const x = r() * 400, y = 470 + r() * 910, w = 8 + r() * 30;
    if (r() < .45) out += `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)})"><ellipse rx="${(w * 1.1).toFixed(1)}" ry="${(w * .46).toFixed(1)}" fill="#e6e2da"/><ellipse rx="${w.toFixed(1)}" ry="${(w * .4).toFixed(1)}" fill="#a39e94"/><ellipse cx="${(w * .12).toFixed(1)}" cy="${(w * .06).toFixed(1)}" rx="${(w * .72).toFixed(1)}" ry="${(w * .26).toFixed(1)}" fill="#7d786e"/></g>`;
    else {
      let ej = ''; for (let j = 0; j < 7; j++) { const a = r() * 6.28; ej += `<circle cx="${(Math.cos(a) * w * 1.4).toFixed(1)}" cy="${(Math.sin(a) * w * .6).toFixed(1)}" r="${(1 + r() * 2).toFixed(1)}" fill="${r() < .5 ? '#efece6' : '#6f6a61'}"/>`; }
      out += `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)})"><ellipse rx="${(w * 1.25).toFixed(1)}" ry="${(w * .52).toFixed(1)}" fill="#f1eee8" opacity=".8"/><ellipse rx="${w.toFixed(1)}" ry="${(w * .42).toFixed(1)}" fill="url(#cf-${k})" stroke="#efece6" stroke-width="1.5"/><ellipse cx="${(w * .2).toFixed(1)}" cy="${(w * .08).toFixed(1)}" rx="${(w * .55).toFixed(1)}" ry="${(w * .2).toFixed(1)}" fill="#5c5850" opacity=".55"/>${ej}</g>`;
    }
  }
  return `<svg class="pan-svg" viewBox="0 0 400 1400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><radialGradient id="cf-${k}" cx=".6" cy=".3" r=".8"><stop offset="0" stop-color="#5c5850"/><stop offset=".75" stop-color="#9d988e"/><stop offset="1" stop-color="#cfcbc2"/></radialGradient>
      <linearGradient id="sf-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfcbc2"/><stop offset="1" stop-color="#a7a298"/></linearGradient></defs>
    <rect width="400" height="1400" fill="#060918"/>${stars}
    <path d="M0,420 Q120,${400 + k * 6} 220,410 T400,420 L400,1400 L0,1400 Z" fill="url(#sf-${k})"/>${out}</svg>`;
}

// ---------- the strip (circular) ----------
function moonPanHTML(baseInner) {
  const panel = (sites, k) => `<div class="pan-panel pan-moon" data-k="${k}"><div class="pan-thumbs">${sites.map((id, j) =>
    `<button class="site-thumb" data-site="${id}" style="left:${THUMB_POS[k][j][0]}%;top:${THUMB_POS[k][j][1]}%"><span class="thumb-img"></span><span class="thumb-name"></span></button>`).join('')}</div></div>`;
  const last = PAN_PANELS.length - 1;
  // start order: [last moon panel][base][moon 0][moon 1] … – the strip re-orders itself while scrolling, so it never ends
  return `<div class="moonpan" id="moonpan">${panel(PAN_PANELS[last], last)}<div class="pan-panel pan-base">${baseInner}</div>${PAN_PANELS.slice(0, last).map(panel).join('')}</div>`;
}
function fillThumb(btn) {
  const id = btn.dataset.site, s = MOON_SITES.find(x => x.id === id), got = (P.rocks || []).includes(id);
  $('.thumb-img', btn).innerHTML = `<svg viewBox="40 250 320 320" aria-hidden="true">${SITE_ART[id]('th-' + id)}</svg>`;
  $('.thumb-name', btn).textContent = (got ? '💎 ' : '') + s.short;
  btn.classList.add('loaded');
}
function openSiteCard(id) {
  const s = MOON_SITES.find(x => x.id === id), got = (P.rocks || []).includes(id);
  const box = document.createElement('div'); box.className = 'site-card-overlay';
  box.innerHTML = `<div class="site-card-pop" role="dialog" aria-label="${s.name}">
      <button class="site-card-x" aria-label="סגירה">✕</button>
      <svg class="site-art" viewBox="0 0 400 600" aria-hidden="true">${SITE_ART[id]('card-' + id)}</svg>
      <div class="site-label"><b>${s.emoji} ${s.name}</b><small>${s.where}</small></div>
      <p class="site-fact">${s.facts[0]}</p>
      <button class="btn site-go ${got ? 'got' : ''}" data-go="#/explore/${id}">${got ? '💎 כבר אספתם – לביקור' : 'לביקור ולאבן הירח 💎'}</button>
    </div>`;
  const close = () => box.remove();
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.site-card-x') || e.target.closest('[data-go]')) close(); });
  document.body.appendChild(box); Sound.pop();
  track('moon_site_open', { site: id });
  addEventListener('hashchange', close, { once: true });
}
let panCleanup = null;
function startMoonPan() {
  if (panCleanup) panCleanup();
  const strip = $('#moonpan'); if (!strip) return;
  const base = $('.pan-base', strip);
  strip.scrollLeft = base.offsetLeft;                         // start on the base
  // draw panels and small pictures only when they come near the screen – one per animation frame
  const queue = [];
  const pump = () => { const el = queue.shift(); if (!el) return;
    if (!el.dataset.drawn) { el.dataset.drawn = 1; el.insertAdjacentHTML('afterbegin', craterField(+el.dataset.k)); $$('.site-thumb', el).forEach(fillThumb); placeThumbs(); }
    if (queue.length) requestAnimationFrame(pump); };
  const io = new IntersectionObserver((ents) => ents.forEach(e => { if (e.isIntersecting && !queue.includes(e.target)) { queue.push(e.target); io.unobserve(e.target); if (queue.length === 1) requestAnimationFrame(pump); } }), { root: strip, rootMargin: '0px 60% 0px 60%' });
  $$('.pan-moon', strip).forEach(el => io.observe(el));
  // the small pictures follow the page's vertical scroll so they are always in view
  const placeThumbs = () => {
    const r = strip.getBoundingClientRect(), top = $('.topbar') ? $('.topbar').getBoundingClientRect().bottom + 6 : 70;
    const vh = Math.min(innerHeight - top - 10, r.height);
    $$('.pan-thumbs', strip).forEach(t => { t.style.height = vh + 'px'; t.style.top = Math.max(0, Math.min(r.height - vh, top - r.top)) + 'px'; });
  };
  // endless: when we get close to an end, move the panel from the other end over (and keep the view still)
  let drag = null, moved = false;
  const wrap = () => {
    const W = strip.clientWidth;
    if (strip.scrollLeft < W * 0.5) { strip.prepend(strip.lastElementChild); strip.scrollLeft += W; if (drag) drag.s += W; }
    else if (strip.scrollLeft > strip.scrollWidth - W * 1.5) { strip.append(strip.firstElementChild); strip.scrollLeft -= W; if (drag) drag.s -= W; }
  };
  const onPan = () => {
    wrap();
    const away = Math.abs(strip.scrollLeft - base.offsetLeft) > strip.clientWidth * 0.35;
    document.body.classList.toggle('pan-away', away);
    if (away && !P.panned) { P.panned = 1; save(); }
  };
  // mouse drag (touch scrolls natively)
  const down = (e) => { if (e.pointerType !== 'mouse') return; drag = { x: e.clientX, s: strip.scrollLeft }; moved = false; strip.classList.add('dragging'); };
  const move = (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) moved = true; strip.scrollLeft = drag.s - dx; };
  const up = () => { if (drag) { drag = null; strip.classList.remove('dragging'); } };
  const click = (e) => {
    if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; return; }
    const t = e.target.closest('.site-thumb'); if (t) { e.stopPropagation(); openSiteCard(t.dataset.site); }
  };
  strip.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up);
  strip.addEventListener('click', click, true);
  strip.addEventListener('scroll', onPan, { passive: true });
  addEventListener('scroll', placeThumbs, { passive: true }); addEventListener('resize', placeThumbs);
  if (!P.panned) setTimeout(() => document.body.contains(strip) && showToast('👈 גררו את הירח הצידה – יש עוד מקומות לגלות! 👉', 3800), 1200);
  panCleanup = () => { io.disconnect(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('scroll', placeThumbs); removeEventListener('resize', placeThumbs); document.body.classList.remove('pan-away'); panCleanup = null; };
  addEventListener('hashchange', () => panCleanup && panCleanup(), { once: true });
}
