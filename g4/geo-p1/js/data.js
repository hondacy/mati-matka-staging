// ===== כיתה ד' ספר גאומטריה חלק 1 – "בונים עיר בחלל!" (content) =====
// After the comets, the team builds a huge space station. Each chapter of the grade-4 geometry book is a building
// stage; every right answer earns building parts ⚙️, and the child freely builds and furnishes the station (part5.js).
const CFG = {
  id: 'g4-geo-p1',
  name: "כיתה ד' ספר גאומטריה חלק 1",
  key: 'mm_progress_g4geo1',
  unit: 'שלב',
  doneTitle: 'שלב הבנייה הושלם! 🏗️',
  homeLabel: 'לתחנה שלי 🛰️',
  routes: {},                       // filled by part5.js (build mode, rooms)
  quizDoneHTML: (st) => `<p class="sub" style="font-size:1.2rem">${st.mission} – מוכן! פריטים חדשים נפתחו בקטלוג הבנייה 🛠️</p>`
};

const txtOpts = (right, wrongs) => shuffle([{ html: right, correct: true }, ...wrongs.map(w => ({ html: w }))]);
const svgOpts = (right, wrongs) => shuffle([{ html: right, correct: true }, ...wrongs.map(w => ({ html: w }))]);
const INKC = '#2d3454';

// ---------- drawing helpers ----------
function polyPts(n, r = 40, cx = 50, cy = 50, rot = -90) {
  return Array.from({ length: n }, (_, i) => { const a = (rot + i * 360 / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
}
const ptsStr = (pts) => pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
function shapeSVG(pts, { fill = '#bfe9ff', size = 90, extra = '' } = {}) {
  return `<svg class="shape" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><polygon points="${ptsStr(pts)}" fill="${fill}" stroke="${INKC}" stroke-width="3" stroke-linejoin="round"/>${extra}</svg>`;
}
const regular = (n, opt) => shapeSVG(polyPts(n), opt);
const SHAPES = {   // named shapes as point lists in a 100×100 box
  square: [[20, 20], [80, 20], [80, 80], [20, 80]],
  rect: [[10, 30], [90, 30], [90, 70], [10, 70]],
  rhombus: [[50, 8], [86, 50], [50, 92], [14, 50]],
  trapezoid: [[30, 25], [70, 25], [92, 75], [8, 75]],
  parallelogram: [[25, 25], [92, 25], [75, 75], [8, 75]],
  equilateral: polyPts(3, 44, 50, 58),
  isosceles: [[50, 8], [78, 90], [22, 90]],
  scalene: [[15, 85], [90, 85], [35, 15]],
  right: [[18, 15], [18, 85], [88, 85]],
  obtuse: [[8, 80], [92, 80], [30, 58]],
  acute: [[50, 10], [85, 85], [15, 85]],
  irregular: [[12, 20], [80, 10], [92, 70], [30, 88]],
  lshape: [[15, 10], [40, 10], [40, 65], [90, 65], [90, 90], [15, 90]],
  hexagon: polyPts(6), pentagon: polyPts(5)
};
const rightMark = (x, y, s = 10, dx = 1, dy = -1) => `<path d="M${x},${y + dy * s} h${dx * s} v${-dy * s}" fill="none" stroke="#f05478" stroke-width="2.5"/>`;
// a rectangle drawn on squares
function gridRect(a, b, { cell = 14, fill = '#ffe58a' } = {}) {
  const W = a * cell + 8, H = b * cell + 8;
  let g = ''; for (let x = 0; x <= a; x++) g += `<line x1="${4 + x * cell}" y1="4" x2="${4 + x * cell}" y2="${4 + b * cell}" stroke="#c98a00" stroke-width="1"/>`;
  for (let y = 0; y <= b; y++) g += `<line x1="4" y1="${4 + y * cell}" x2="${4 + a * cell}" y2="${4 + y * cell}" stroke="#c98a00" stroke-width="1"/>`;
  return `<svg class="shape" viewBox="0 0 ${W} ${H}" width="${Math.min(260, W * 1.4)}" aria-hidden="true"><rect x="4" y="4" width="${a * cell}" height="${b * cell}" fill="${fill}" stroke="${INKC}" stroke-width="2.5"/>${g}</svg>`;
}
// a box made of unit cubes, in a simple oblique view (a wide, b deep, c high)
function cubesSVG(a, b, c, s = 16) {
  const dx = s * 0.5, dy = s * 0.4, W = a * s + b * dx + 10, H = c * s + b * dy + 10, ox = 5, oy = 5 + b * dy;
  let p = '';
  for (let z = 0; z < c; z++) for (let x = 0; x < a; x++) p += `<rect x="${ox + x * s}" y="${oy + (c - 1 - z) * s}" width="${s}" height="${s}" fill="#7fd0f0" stroke="${INKC}" stroke-width="1.2"/>`;          // front
  for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const X = ox + x * s + y * dx, Y = oy - y * dy - dy; p += `<polygon points="${X},${Y + dy} ${X + s},${Y + dy} ${X + s + dx},${Y} ${X + dx},${Y}" fill="#bfe9ff" stroke="${INKC}" stroke-width="1.2"/>`; }   // top
  for (let y = 0; y < b; y++) for (let z = 0; z < c; z++) { const X = ox + a * s + y * dx, Y = oy + (c - 1 - z) * s - y * dy; p += `<polygon points="${X},${Y} ${X + dx},${Y - dy} ${X + dx},${Y - dy + s} ${X},${Y + s}" fill="#3a9fc4" stroke="${INKC}" stroke-width="1.2"/>`; }   // side
  return `<svg class="shape" viewBox="0 0 ${W} ${H}" width="${Math.min(240, W * 1.6)}" aria-hidden="true">${p}</svg>`;
}
// box nets on a grid of squares
const NETS_OK = [[[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[2, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]]];
const NETS_BAD = [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]], [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [2, 0]], [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]]];
function netSVG(cells, s = 16) {
  const w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1;
  return `<svg class="shape" viewBox="0 0 ${w * s + 4} ${h * s + 4}" width="${Math.min(140, (w * s + 4) * 1.5)}" aria-hidden="true">${cells.map(([x, y]) => `<rect x="${2 + x * s}" y="${2 + y * s}" width="${s}" height="${s}" fill="#ffd27a" stroke="${INKC}" stroke-width="1.5"/>`).join('')}</svg>`;
}
const axisLine = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f05478" stroke-width="3" stroke-dasharray="6 4"/>`;
const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

// ---------- stage 1: calendar and time ----------
const timeQuestions = [
  () => { const [m, d] = pick([['ינואר', 31], ['מרץ', 31], ['אפריל', 30], ['יוני', 30], ['יולי', 31], ['ספטמבר', 30], ['נובמבר', 30], ['דצמבר', 31]]);
    return { prompt: `כמה ימים יש בחודש ${m}?`, options: numOpts(d, [d === 31 ? 30 : 31, 28, 29]) }; },
  () => { const k = rnd(2, 6); return { prompt: `${k} שבועות הם כמה ימים?`, options: numOpts(7 * k, [5 * k, 7 * k + 7, k + 7]) }; },
  () => { const s = rnd(0, 6), n = rnd(3, 20), ans = (s + n) % 7, wr = shuffle([0, 1, 2, 3, 4, 5, 6].filter(x => x !== ans)).slice(0, 3);
    return { prompt: `החלק יוצא לדרך ביום ${DAYS[s]}. באיזה יום הוא יגיע לתחנה, אחרי ${n} ימים?`, options: txtOpts('יום ' + DAYS[ans], wr.map(w => 'יום ' + DAYS[w])) }; },
  () => { const h1 = rnd(7, 12), d = rnd(1, 5), h2 = h1 + d;
    return { prompt: `העבודה בחללית התחילה ב־<span class="ltr">${h1}:00</span> ונגמרה ב־<span class="ltr">${h2}:30</span>. כמה זמן נמשכה?`, options: txtOpts(`${d === 1 ? 'שעה' : d + ' שעות'} וחצי`, [`${d + 1} שעות וחצי`, `${d === 1 ? 'שעה' : d + ' שעות'} ו־30 שניות`, `${d} שעות ו־3 דקות`].map(x => x.replace('1 שעות', 'שעה'))) }; },
  () => { const [q, a, w] = pick([['שעה ורבע', 75, [65, 125, 90]], ['שעה וחצי', 90, [80, 150, 70]], ['שעתיים', 120, [200, 100, 60]], ['רבע שעה', 15, [25, 4, 45]], ['שלושה רבעי שעה', 45, [34, 75, 30]]]);
    return { prompt: `${q} הן כמה דקות?`, options: numOpts(a, w) }; },
  () => { const k = rnd(2, 4); return { prompt: `${k} ימים הם כמה שעות?`, options: numOpts(24 * k, [12 * k, 20 * k, 24 + k]) }; },
  () => { const d = rnd(2, 15), n = rnd(5, 14);
    return { prompt: `היום ה־${d} בחודש. איזה תאריך יהיה בעוד ${n} ימים?`, options: numOpts(d + n, [d + n - 1, d + n + 1, d + n + 7]) }; },
  () => pick([
    () => ({ prompt: 'כמה חודשים יש בשנה?', options: numOpts(12, [10, 52, 30]) }),
    () => ({ prompt: 'כמה שבועות יש בערך בשנה?', options: numOpts(52, [12, 30, 365]) }),
    () => ({ prompt: 'כמה ימים יש בשנה רגילה?', options: numOpts(365, [360, 300, 52]) })])()
];

// ---------- stage 2: polygons ----------
const PNAMES = { 3: 'משולש', 4: 'מרובע', 5: 'מחומש', 6: 'משושה', 8: 'מתומן' };
const polygonQuestions = [
  () => { const n = pick([3, 4, 5, 6, 7, 8]); return { prompt: 'כמה צלעות יש לפאנל הזה?', extra: `<div class="center">${regular(n)}</div>`, options: numOpts(n, [n - 1, n + 1, n + 2]) }; },
  () => { const n = pick([3, 4, 5, 6, 8]), others = shuffle([3, 4, 5, 6, 8].filter(x => x !== n)).slice(0, 3);
    return { prompt: `איזה פאנל הוא <b>${PNAMES[n]}</b>?`, options: svgOpts(regular(n, { size: 70 }), others.map(o => regular(o, { size: 70 }))) }; },
  () => { const n = pick([5, 6, 8]); return { prompt: `כמה קודקודים יש ל${PNAMES[n]}?`, options: numOpts(n, [n - 1, n + 2, n * 2]) }; },
  () => { const t = pick(['acute', 'right', 'obtuse']), name = { acute: 'חד־זווית', right: 'ישר־זווית', obtuse: 'קהה־זווית' };
    return { prompt: 'איזה משולש זה, לפי הזוויות שלו?', extra: `<div class="center">${shapeSVG(SHAPES[t], { extra: t === 'right' ? rightMark(18, 85, 10, 1, -1) : '' })}</div>`, options: txtOpts(name[t], Object.values(name).filter(x => x !== name[t])) }; },
  () => { const [k, lens, right] = pick([['eq', [5, 5, 5], 'שווה־צלעות'], ['iso', [6, 6, 4], 'שווה־שוקיים'], ['sca', [3, 5, 7], 'שונה־צלעות']]);
    return { prompt: `למשולש יש צלעות באורכים <span class="ltr">${lens.join(', ')}</span> ס"מ. איזה משולש זה?`, options: txtOpts(right, ['שווה־צלעות', 'שווה־שוקיים', 'שונה־צלעות'].filter(x => x !== right)) }; },
  () => { const [q, a] = pick([['ל־4 צלעות שוות ו־4 זוויות ישרות', 'ריבוע'], ['ל־4 זוויות ישרות, אבל הצלעות הסמוכות לא שוות', 'מלבן'], ['ל־4 צלעות שוות, בלי זוויות ישרות', 'מעוין'], ['רק לזוג אחד של צלעות מקבילות', 'טרפז']]);
    return { prompt: `לאיזה מרובע יש ${q}?`, options: txtOpts(a, ['ריבוע', 'מלבן', 'מעוין', 'טרפז'].filter(x => x !== a)) }; },
  () => { const [shape, n] = pick([['rect', 2], ['square', 2], ['pentagon', 5]]);
    return { prompt: 'כמה אלכסונים יש למצולע הזה?', extra: `<div class="center">${shapeSVG(SHAPES[shape])}</div>`, options: numOpts(n, [n + 1, n === 2 ? 4 : 10, n === 2 ? 1 : 3]) }; },
  () => { const [shape, n] = pick([['rect', 2], ['trapezoid', 1], ['acute', 0], ['parallelogram', 2]]);
    return { prompt: 'כמה זוגות של צלעות מקבילות יש למצולע הזה?', extra: `<div class="center">${shapeSVG(SHAPES[shape])}</div>`, options: numOpts(n, [0, 1, 2, 3, 4].filter(x => x !== n).slice(0, 3)) }; }
];

// ---------- stage 3: area (and perimeter) ----------
const areaQuestions = [
  () => { const a = rnd(3, 8), b = rnd(2, 6); return { prompt: 'מה השטח של הרצפה, במשבצות?', extra: `<div class="center">${gridRect(a, b)}</div>`, options: numOpts(a * b, [2 * (a + b), a + b, a * b + a]) }; },
  () => { const a = rnd(3, 9), b = rnd(2, 7); return { prompt: `רצפה מלבנית באורך ${a} מטר וברוחב ${b} מטר. מה השטח שלה?`, options: txtOpts(`${a * b} מ"ר`, [`${2 * (a + b)} מ"ר`, `${a + b} מ"ר`, `${a * b * 2} מ"ר`].filter(x => x !== `${a * b} מ"ר`)) }; },
  () => { const a = rnd(3, 9), b = rnd(2, 7); return { prompt: `לרצפה מלבנית אורך ${a} מטר ורוחב ${b} מטר. מה ה<b>היקף</b> שלה?`, options: numOpts(2 * (a + b), [a * b, a + b, 2 * a + b]) }; },
  () => { const s = rnd(3, 9); return { prompt: `חדר ריבועי, אורך הצלע ${s} מטר. מה השטח שלו במ"ר?`, options: numOpts(s * s, [4 * s, 2 * s, s * s + s]) }; },
  () => { const b = rnd(2, 8), a = rnd(3, 9); return { prompt: `השטח של רצפה מלבנית הוא ${a * b} מ"ר, והאורך שלה ${a} מטר. מה הרוחב?`, options: numOpts(b, [a * b - a, a * b + a, b + 2]) }; },
  () => { let a1, b1, a2, b2; do { a1 = rnd(2, 9); b1 = rnd(2, 9); a2 = rnd(2, 9); b2 = rnd(2, 9); } while (a1 * b1 === a2 * b2);
    const right = a1 * b1 > a2 * b2 ? `<span class="ltr">${a1} × ${b1}</span>` : `<span class="ltr">${a2} × ${b2}</span>`, wrong = a1 * b1 > a2 * b2 ? `<span class="ltr">${a2} × ${b2}</span>` : `<span class="ltr">${a1} × ${b1}</span>`;
    return { prompt: `לאיזו חממה יש שטח גדול יותר? (המידות במטרים)`, options: txtOpts(right, [wrong, 'השטחים שווים']) }; },
  () => { const a = rnd(3, 6), b = rnd(2, 4), s = rnd(2, 3);
    return { prompt: `החממה בנויה ממלבן <span class="ltr">${a} × ${b}</span> ועוד ריבוע <span class="ltr">${s} × ${s}</span> (במטרים). מה השטח של כל החממה?`, options: numOpts(a * b + s * s, [a * b + 2 * s, a * b, (a + s) * b]) }; },
  () => ({ prompt: 'באיזו יחידה מודדים שטח של רצפה?', options: txtOpts('מטר רבוע (מ"ר)', ['מטר (מ\')', 'קילוגרם (ק"ג)', 'ליטר']) })
];

// ---------- stage 4: symmetry ----------
const AXES = [['square', 4, 'ריבוע'], ['rect', 2, 'מלבן'], ['equilateral', 3, 'משולש שווה־צלעות'], ['hexagon', 6, 'משושה משוכלל'], ['isosceles', 1, 'משולש שווה־שוקיים'], ['pentagon', 5, 'מחומש משוכלל']];
const symmetryQuestions = [
  () => { const [k, n, name] = pick(AXES); return { prompt: `כמה צירי סימטרייה יש ל${name}?`, extra: `<div class="center">${shapeSVG(SHAPES[k])}</div>`, options: numOpts(n, [n + 1, n === 1 ? 0 : n - 1, n * 2]) }; },
  () => { const [shape, line, yes] = pick([['rect', axisLine(50, 20, 50, 80), true], ['rect', axisLine(10, 30, 90, 70), false], ['square', axisLine(20, 20, 80, 80), true], ['isosceles', axisLine(50, 5, 50, 95), true], ['parallelogram', axisLine(50, 15, 50, 85), false], ['scalene', axisLine(50, 10, 50, 92), false]]);
    return { prompt: 'האם הקו המקווקו הוא ציר סימטרייה?', extra: `<div class="center">${shapeSVG(SHAPES[shape], { extra: line })}</div>`, options: [{ html: 'כן', correct: yes }, { html: 'לא', correct: !yes }] }; },
  () => { const sym = pick(['isosceles', 'rect', 'rhombus', 'hexagon']);
    return { prompt: 'לאיזה חלון יש ציר סימטרייה?', options: svgOpts(shapeSVG(SHAPES[sym], { size: 70 }), ['scalene', 'irregular', 'parallelogram'].map(k => shapeSVG(SHAPES[k], { size: 70 }))) }; },
  () => { const d = rnd(1, 4); return { prompt: `נורה בחלון נמצאת במרחק ${d} משבצות משמאל לציר הסימטרייה. איפה תהיה בת־הזוג שלה?`, options: txtOpts(`${d} משבצות מימין לציר`, [`${d + 1} משבצות מימין לציר`, `${d} משבצות משמאל לציר`, 'על הציר']) }; },
  () => ({ prompt: 'כמה צירי סימטרייה יש לעיגול?', options: txtOpts('אינסוף', ['1', '2', '4']) }),
  () => { const [k, n, name] = pick(AXES.slice(0, 4)); return { prompt: `לכנף הסולרית יש צורה של ${name}. כמה צירי סימטרייה יש לה?`, options: numOpts(n, [n + 2, 1, n * 2]) }; },
  () => { const [shape, line, yes] = pick([['rhombus', axisLine(50, 2, 50, 98), true], ['trapezoid', axisLine(50, 18, 50, 82), true], ['right', axisLine(18, 15, 88, 85), false], ['lshape', axisLine(52, 5, 52, 95), false]]);
    return { prompt: 'האם הקו המקווקו מחלק את הפאנל לשני חצאים שהם תמונת מראה?', extra: `<div class="center">${shapeSVG(SHAPES[shape], { extra: line })}</div>`, options: [{ html: 'כן', correct: yes }, { html: 'לא', correct: !yes }] }; },
  () => { const [k, n, name] = pick(AXES.slice(1)); return { prompt: `כמה צירי סימטרייה יש ל${name}?`, extra: `<div class="center">${shapeSVG(SHAPES[k])}</div>`, options: numOpts(n, [n + 1, 0, 8]) }; }
];

// ---------- stage 5: boxes ----------
const boxQuestions = [
  () => ({ prompt: 'כמה פאות יש לארגז שצורתו תיבה?', extra: `<div class="center">${cubesSVG(3, 2, 2)}</div>`, options: numOpts(6, [4, 8, 12]) }),
  () => ({ prompt: 'כמה מקצועות יש לתיבה?', extra: `<div class="center">${cubesSVG(3, 2, 2)}</div>`, options: numOpts(12, [6, 8, 10]) }),
  () => ({ prompt: 'כמה קודקודים יש לתיבה?', extra: `<div class="center">${cubesSVG(3, 2, 2)}</div>`, options: numOpts(8, [6, 4, 12]) }),
  () => { const good = pick(NETS_OK), bad = shuffle(NETS_BAD).slice(0, 3);
    return { prompt: 'איזו פריסה תתקפל לקובייה?', options: svgOpts(netSVG(good), bad.map(n => netSVG(n))) }; },
  () => { const bad = pick(NETS_BAD), good = shuffle(NETS_OK).slice(0, 3);
    return { prompt: 'איזו פריסה <b>לא</b> תתקפל לקובייה?', options: svgOpts(netSVG(bad), good.map(n => netSVG(n))) }; },
  () => ({ prompt: 'לכל פאה של תיבה יש צורה של…', options: txtOpts('מלבן', ['משולש', 'עיגול', 'משושה']) }),
  () => ({ prompt: 'כמה פאות של קובייה נפגשות בכל קודקוד?', options: numOpts(3, [2, 4, 6]) }),
  () => { const s = rnd(2, 9); return { prompt: `לארגז בצורת קובייה כל מקצוע באורך ${s} ס"מ. מה סכום האורכים של כל המקצועות?`, options: numOpts(12 * s, [6 * s, 8 * s, 4 * s]) }; }
];

// ---------- stage 6: volume ----------
const volumeQuestions = [
  () => { const a = rnd(2, 4), b = rnd(1, 3), c = rnd(1, 3); return { prompt: 'מכמה קוביות בנוי המכל?', extra: `<div class="center">${cubesSVG(a, b, c)}</div>`, options: numOpts(a * b * c, [a * b, a + b + c, a * b * c + a]) }; },
  () => { const a = rnd(2, 6), b = rnd(2, 5), c = rnd(2, 4); return { prompt: `מכל בצורת תיבה: <span class="ltr">${a} × ${b} × ${c}</span> ס"מ. מה הנפח שלו בסמ"ק?`, options: numOpts(a * b * c, [a + b + c, a * b, 2 * (a * b + b * c + a * c)]) }; },
  () => { const a = rnd(2, 5), b = rnd(2, 4), c = rnd(2, 5); return { prompt: `בכל שכבה במכל יש <span class="ltr">${a} × ${b}</span> קוביות, ויש ${c} שכבות. כמה קוביות יש בסך הכול?`, options: numOpts(a * b * c, [a * b + c, a * b, (a + b) * c]) }; },
  () => ({ prompt: 'באיזו יחידה מודדים נפח?', options: txtOpts('סמ"ק (סנטימטר מעוקב)', ['סמ"ר (סנטימטר רבוע)', 'ס"מ (סנטימטר)', 'ק"ג (קילוגרם)']) }),
  () => ({ prompt: 'ליטר אחד הוא כמה סמ"ק?', options: numOpts(1000, [100, 10, 10000]) }),
  () => { let A, B; do { A = [rnd(2, 5), rnd(2, 5), rnd(2, 5)]; B = [rnd(2, 5), rnd(2, 5), rnd(2, 5)]; } while (A[0] * A[1] * A[2] === B[0] * B[1] * B[2]);
    const va = A[0] * A[1] * A[2], vb = B[0] * B[1] * B[2], fa = `<span class="ltr">${A.join(' × ')}</span>`, fb = `<span class="ltr">${B.join(' × ')}</span>`;
    return { prompt: 'איזה מכל מחזיק יותר? (המידות בס"מ)', options: txtOpts(va > vb ? fa : fb, [va > vb ? fb : fa, 'הם מחזיקים אותו דבר']) }; },
  () => { const s = rnd(2, 5); return { prompt: `קובייה שאורך המקצוע שלה ${s} ס"מ. מה הנפח שלה בסמ"ק?`, options: numOpts(s * s * s, [3 * s, s * s, 6 * s * s]) }; },
  () => { const [L, f, ans, w] = pick([[12, [3, 4], 9, [3, 4, 8]], [20, [1, 4], 5, [4, 15, 16]], [16, [1, 2], 8, [2, 14, 4]], [30, [2, 3], 20, [10, 15, 6]]]);
    return { prompt: `מכל המים מחזיק ${L} ליטר. מילאו <span class="ltr">${F(...f)}</span> ממנו. כמה ליטר מים יש בו?`, options: numOpts(ans, w) }; }
];

const STATIONS = [
  {
    id: 'time', title: 'לוח שנה וחישובי זמן', mission: 'לוח זמני השיגור', part: 'core', emoji: '📅', color: '#22a6b3',
    intro: 'כל חלק של התחנה משוגר מכדור הארץ בזמן אחר. בונים את לוח הזמנים – ומקבלים את חלקי הבנייה הראשונים!',
    help: 'בשלב הזה מתכננים מתי משגרים כל חלק לתחנה. צפו בתדריך, שחקו – ותענו בחידון. על כל תשובה נכונה מקבלים ⚙️ חלקי בנייה, ואיתם בונים את התחנה שלכם במצב הבנייה!',
    video: { src: 'videos/city1-time.mp4', poster: 'videos/city1-time.jpg', title: 'לוח שנה וזמן' },
    game: { title: 'מתכננים את השיגורים', sub: 'ימים, שבועות ושעות', done: 'לוח הזמנים מוכן!',
      help: 'בלוח השנה לחצו על התאריך הנכון. ספרו קדימה מהיום המסומן – כל משבצת היא יום אחד. בשאלות האחרות בחרו את התשובה הנכונה.',
      rounds: [
        { type: 'calendar', month: 'חודש השיגורים', startDay: 3, days: 30, mark: 5, answer: 14, prompt: 'השיגור הראשון ב־5 בחודש (מסומן). לחצו על התאריך שיהיה <b>9 ימים</b> אחריו.', hint: 'ספרו 9 משבצות קדימה מה־5' },
        { type: 'mc', gen: () => timeQuestions[1]() },
        { type: 'calendar', month: 'חודש השיגורים', startDay: 3, days: 30, answer: 4, prompt: 'לחצו על יום <b>שבת</b> הראשון בחודש.', hint: 'שבת היא העמודה האחרונה (ש)' },
        { type: 'mc', gen: () => timeQuestions[2]() },
        { type: 'calendar', month: 'חודש השיגורים', startDay: 3, days: 30, mark: 8, answer: 22, prompt: 'משימת התיקון מתחילה ב־8 בחודש ונמשכת <b>שבועיים</b>. לחצו על התאריך שבו היא נגמרת.', hint: 'שבועיים = 14 ימים. 8 ועוד 14…' },
        { type: 'mc', gen: () => timeQuestions[4]() },
        { type: 'mc', gen: () => timeQuestions[3]() },
        { type: 'calendar', month: 'חודש השיגורים', startDay: 3, days: 30, answer: 29, prompt: 'לחצו על יום <b>רביעי האחרון</b> בחודש.', hint: 'רביעי היא העמודה ד – חפשו את המספר הכי גדול בה' },
        { type: 'mc', gen: () => timeQuestions[6]() }
      ] },
    quiz: { title: 'בדיקת לוח הזמנים', count: 8, generators: timeQuestions }
  },
  {
    id: 'polygons', title: 'מצולעים', mission: 'שלד התחנה', part: 'frame', emoji: '🔷', color: '#7c5cd6',
    intro: 'השלד של התחנה בנוי מפאנלים בצורות שונות: משולשים, מרובעים, משושים… מכירים את כולם!',
    help: 'כאן מכירים מצולעים: סופרים צלעות וקודקודים, ומזהים משולשים ומרובעים. כל תשובה נכונה = עוד ⚙️ חלקי בנייה. אחרי השלב הזה נפתחים בקטלוג מעבדה ותחנת עגינה!',
    video: { src: 'videos/city2-polygons.mp4', poster: 'videos/city2-polygons.jpg', title: 'מצולעים' },
    game: { title: 'מרכיבים את השלד', sub: 'צלעות, קודקודים וסוגים', done: 'השלד עומד!',
      help: 'הסתכלו על כל פאנל: ספרו צלעות וקודקודים, ובדקו את הזוויות – זווית ישרה מסומנת בריבוע קטן. בחרו את התשובה הנכונה.',
      rounds: [0, 1, 2, 3, 4, 5, 6, 7, 1].map(i => ({ type: 'mc', gen: () => polygonQuestions[i]() })) },
    quiz: { title: 'בדיקת השלד', count: 8, generators: polygonQuestions }
  },
  {
    id: 'area', title: 'מדידת שטח', mission: 'רצפות וחממה', part: 'floor', emoji: '🟨', color: '#ffc83c',
    intro: 'בכל חדר צריך רצפה, ובחממה ערוגות. מרצפים משבצות ומחשבים כמה מקום יש!',
    help: 'שטח = כמה משבצות מכסות את הרצפה. במלבן כופלים אורך ברוחב. היזהרו לא להתבלבל עם היקף – ההיקף הוא האורך מסביב. אחרי השלב נפתחים חממה, כיפת תצפית ורצפות חדשות!',
    video: { src: 'videos/city3-area.mp4', poster: 'videos/city3-area.jpg', title: 'מדידת שטח' },
    game: { title: 'מרצפים את התחנה', sub: 'שטח במשבצות', done: 'כל הרצפות מוכנות!',
      help: 'במשחק הריצוף לחצו על משבצות כדי לרצף. כשמבקשים מלבן – הרצפה צריכה להיות מלבן מלא, בלי חורים. בסוף לחצו "בדיקה".',
      rounds: [
        { type: 'tiles', w: 6, h: 5, target: 6, rect: [3, 2], prompt: 'רצפו רצפה מלבנית בגודל <span class="ltr">3 × 2</span>' },
        { type: 'mc', gen: () => areaQuestions[0]() },
        { type: 'tiles', w: 6, h: 5, target: 12, rect: [4, 3], prompt: 'רצפו חדר מלבני שהשטח שלו <b>12 משבצות</b> ואורכו 4' },
        { type: 'mc', gen: () => areaQuestions[2]() },
        { type: 'tiles', w: 6, h: 6, target: 16, rect: [4, 4], prompt: 'רצפו חדר <b>ריבועי</b> שהשטח שלו 16 משבצות' },
        { type: 'mc', gen: () => areaQuestions[3]() },
        { type: 'mc', gen: () => areaQuestions[4]() },
        { type: 'tiles', w: 6, h: 5, target: 10, prompt: 'רצפו ערוגה בחממה בשטח של <b>10 משבצות</b> – בכל צורה שתרצו!' },
        { type: 'mc', gen: () => areaQuestions[6]() }
      ] },
    quiz: { title: 'בדיקת הרצפות', count: 8, generators: areaQuestions }
  },
  {
    id: 'symmetry', title: 'סימטרייה', mission: 'חלונות וכנפיים סולריות', part: 'window', emoji: '🪟', color: '#f05478',
    intro: 'החלונות והכנפיים הסולריות של התחנה סימטריים – צד אחד הוא תמונת מראה של הצד השני.',
    help: 'צורה סימטרית מתחלקת בקו – ציר הסימטרייה – לשני חצאים שהם תמונת מראה. כל נקודה נמצאת באותו מרחק מהציר כמו בת־הזוג שלה. אחרי השלב נפתחים כנפיים סולריות, אנטנה וחלונות מעוצבים!',
    video: { src: 'videos/city4-symmetry.mp4', poster: 'videos/city4-symmetry.jpg', title: 'סימטרייה' },
    game: { title: 'מעצבים חלונות סימטריים', sub: 'צירי סימטרייה', done: 'החלונות זוהרים!',
      help: 'בחלון יש קו מקווקו – ציר הסימטרייה. צד שמאל כבר צבוע. צבעו בצד ימין את תמונת המראה, ולחצו "בדיקה".',
      rounds: [
        { type: 'mirror', w: 6, h: 4, left: [0, 7, 14, 20] },
        { type: 'mc', gen: () => symmetryQuestions[1]() },
        { type: 'mirror', w: 6, h: 5, left: [2, 7, 8, 13, 14, 20, 26] },
        { type: 'mc', gen: () => symmetryQuestions[0]() },
        { type: 'mirror', w: 8, h: 5, left: [3, 10, 11, 17, 18, 19, 25, 26, 33] },
        { type: 'mc', gen: () => symmetryQuestions[2]() },
        { type: 'mc', gen: () => symmetryQuestions[3]() },
        { type: 'mirror', w: 8, h: 6, left: [0, 9, 18, 27, 35, 1, 2, 3, 43, 42] },
        { type: 'mc', gen: () => symmetryQuestions[6]() }
      ] },
    quiz: { title: 'בדיקת החלונות', count: 8, generators: symmetryQuestions }
  },
  {
    id: 'boxes', title: 'תיבות', mission: 'מחסני משא', part: 'cargo', emoji: '📦', color: '#ff8a3d',
    intro: 'אספקה מגיעה בארגזים בצורת תיבה. מכירים פאות, מקצועות וקודקודים – ומקפלים ארגזים מפריסות!',
    help: 'לתיבה יש 6 פאות (הצדדים השטוחים), 12 מקצועות (הקווים) ו־8 קודקודים (הפינות). פריסה היא התיבה כשפותחים אותה לשטוח. אחרי השלב נפתחים מחסן משא, ארגזים ורהיטים!',
    video: { src: 'videos/city5-boxes.mp4', poster: 'videos/city5-boxes.jpg', title: 'תיבות' },
    game: { title: 'מקפלים ארגזי אספקה', sub: 'פאות, מקצועות, קודקודים ופריסות', done: 'המחסן מלא!',
      help: 'דמיינו שמקפלים את הפריסה: כל משבצת היא פאה. בקובייה צריך 6 פאות, ואסור ששתי משבצות יגיעו לאותו מקום כשמקפלים.',
      rounds: [0, 1, 2, 3, 5, 4, 6, 3, 7].map(i => ({ type: 'mc', gen: () => boxQuestions[i]() })) },
    quiz: { title: 'בדיקת המחסן', count: 8, generators: boxQuestions }
  },
  {
    id: 'volume', title: 'מדידת נפח', mission: 'מכלי חמצן ומים', part: 'tank', emoji: '🧪', color: '#3cb371',
    intro: 'השלב האחרון: ממלאים את מכלי החמצן והמים – וכל התחנה נדלקת!',
    help: 'נפח = כמה קוביות נכנסות בתוך המכל. בתיבה כופלים אורך × רוחב × גובה. נפח מודדים בסמ"ק, וליטר אחד = 1,000 סמ"ק. אחרי השלב נפתחים מכלים, טבעת תצפית – וכל האורות בתחנה!',
    video: { src: 'videos/city6-volume.mp4', poster: 'videos/city6-volume.jpg', title: 'מדידת נפח' },
    game: { title: 'ממלאים את המכלים', sub: 'קוביות וסמ"ק', done: 'התחנה מוכנה למגורים!',
      help: 'ספרו קוביות בשכבות: כמה בשכבה אחת, וכמה שכבות יש. אחר כך כופלים.',
      rounds: [0, 2, 1, 6, 3, 5, 4, 7, 0].map(i => ({ type: 'mc', gen: () => volumeQuestions[i]() })) },
    quiz: { title: 'בדיקת המכלים', count: 8, generators: volumeQuestions }
  }
];

// ---------- the engineer cat's jokes: 10 per stage ----------
const JOKES = {
  time: [
    ['למה החתולה לא מאחרת אף פעם?', 'כי יש לה תשע נשמות – ותשעה שעונים! ⏰'],
    ['כמה ימים יש בשבוע של חתול?', 'שבעה – וכולם ימי מנוחה 😴'],
    ['מה אמר יום שני ליום ראשון?', '"אתה תמיד מגיע לפניי!" 📅'],
    ['למה לוח השנה עצוב בסוף דצמבר?', 'כי נגמרו לו הימים 🥲'],
    ['איזה חודש הכי קצר?', 'פברואר – הוא אכל את שאר הימים שלו 🍰'],
    ['מה עושה שעון רעב?', 'חוזר לשניות 😋'],
    ['למה בתחנת החלל יש 16 זריחות ביום?', 'כי היא מקיפה את כדור הארץ כל שעה וחצי בערך! 🌅'],
    ['מה אמרה החתולה כשהשיגור התעכב?', '"מיאו… מתי כבר?!" 😾'],
    ['איך קוראים לשבוע שיש בו רק ימי שישי?', 'חלום! 😺'],
    ['למה השעון עלה לתחנה?', 'כדי שהזמן יטוס! 🚀']
  ],
  polygons: [
    ['למה המשולש תמיד מנצח בוויכוח?', 'כי יש לו שלוש נקודות טובות! 🔺'],
    ['מה אמר הריבוע למעגל?', '"יש לך פינה בשבילי?" ⬜'],
    ['למה המשושה אוהב דבורים?', 'כי הן בונות בתים בצורה שלו! 🐝'],
    ['איך קוראים למצולע עם 8 צלעות שאוהב ים?', 'מתומן־נון 🐙'],
    ['למה המלבן הלך לחדר כושר?', 'כדי להיות ריבוע מושלם 💪'],
    ['מה אמר הטרפז לכולם?', '"יש לי רק זוג אחד של חברים מקבילים" 🥲'],
    ['למה החתולה ישנה בתוך ריבוע?', 'כי כל חתול יודע – ארגז הוא המקום הכי טוב! 📦'],
    ['מה ההבדל בין קודקוד לצלע?', 'בקודקוד נפגשים – ובצלע הולכים 🚶'],
    ['למה המעוין מחייך?', 'כי כל הצלעות שלו שוות – אין קנאה! 💎'],
    ['מה אמר המשולש הקהה?', '"אני פשוט רחב אופקים" 😎']
  ],
  area: [
    ['למה החתולה סופרת משבצות?', 'כדי לדעת כמה שטיח יש לה לשכב עליו! 🐈'],
    ['מה ההבדל בין שטח להיקף?', 'שטח – איפה ששוכבים. היקף – איפה שרצים מסביב 🏃'],
    ['למה הרצפה נעלבה?', 'כי כולם דרכו עליה 😤'],
    ['מה אמר המטר הרבוע לחבר שלו?', '"בוא נתרצף ביחד!" 🟨'],
    ['איזה ירק הכי אוהב לגדול בחממה של התחנה?', 'חסה – כי יש לה המון שטח עלים 🥬'],
    ['למה הריבוע לא יכול להסתתר?', 'כי תמיד רואים את השטח שלו 👀'],
    ['כמה משבצות צריך לחתול גדול?', 'את כולן – ועוד כרית 😹'],
    ['מה עושה מלבן כשהוא עייף?', 'נשכב לרוחב 😴'],
    ['למה השטח של החממה גדל?', 'כי שתלנו בה עוד משבצות! 🌱'],
    ['מה אמר ההיקף לשטח?', '"אני שומר עליך מסביב!" 🛡️']
  ],
  symmetry: [
    ['למה הפרפר אוהב מראות?', 'כי הוא סימטרי – וזה מחמיא לו 🦋'],
    ['מה אמר צד ימין לצד שמאל?', '"אתה בדיוק כמוני, רק הפוך!" 🪞'],
    ['כמה צירי סימטרייה יש לחתולה?', 'אחד – אבל הזנב שלה תמיד מתבלבל 🐈'],
    ['למה העיגול הכי שמח?', 'כי יש לו אינסוף צירי סימטרייה! ⭕'],
    ['מה עושה חלון סימטרי בלילה?', 'מסתכל על עצמו בחלון ממול 🌙'],
    ['למה הכנף הסולרית לא מתבלבלת?', 'כי שני הצדדים שלה מקבלים את אותה שמש ☀️'],
    ['איך יודעים שהתחנה סימטרית?', 'כשהחתולה הולכת בה – ומרגישה פעמיים בבית 🏠'],
    ['מה אמר ציר הסימטרייה?', '"אני תמיד באמצע העניינים!" 😄'],
    ['למה המספר 8 סימטרי?', 'כי הוא חגורת בטיחות כפולה 🎢'],
    ['מה ראתה החתולה במראה?', 'חתולה סימטרית – ומאוד יפה! 😻']
  ],
  boxes: [
    ['למה חתולים אוהבים תיבות?', 'כי יש בהן 6 פאות של נוחות! 📦'],
    ['מה אמר הקודקוד למקצוע?', '"בוא ניפגש בפינה!" 📐'],
    ['כמה מקצועות יש לתיבה?', '12 – וכולם רוצים להיות מהנדסים 👷'],
    ['למה הקובייה תמיד מאוזנת?', 'כי כל הפאות שלה שוות ⚖️'],
    ['מה עושה ארגז כשהוא שמח?', 'נפתח! 🎁'],
    ['איך קוראים לתיבה שגרה בחלל?', 'ארגז־חלל – והחתולה כבר ישנה בו 😴'],
    ['למה הפריסה התביישה?', 'כי ראו אותה שטוחה לגמרי 🙈'],
    ['מה אמרה החתולה על ארגז האספקה?', '"זה לא ארגז – זה הבית החדש שלי!" 🐈'],
    ['כמה קודקודים יש לקובייה?', '8 – וכל אחד בפינה שלו 😄'],
    ['למה התיבה נכנסה למחסן?', 'כי שם כל החברים שלה מסודרים בשורות 📦📦']
  ],
  volume: [
    ['כמה סמ"ק חלב צריכה חתולה?', 'ליטר – כלומר 1,000 סמ"ק של שמחה 🥛'],
    ['למה המכל אוהב קוביות?', 'כי הן ממלאות אותו בדיוק! 🧊'],
    ['מה אמר הליטר לסמ"ק?', '"אני שווה פי אלף ממך!" 😎'],
    ['למה התחנה נדלקה?', 'כי מילאנו את כל המכלים – ואת הלב! 💡'],
    ['איך מודדים נפח של חתול?', 'סופרים כמה קוביות סוכר הוא מוכן למכור 😹'],
    ['מה עושה קובייה במכל מים?', 'צוללת לשכבה התחתונה 🤿'],
    ['למה המכל לא מתמלא?', 'כי מישהו שותה ממנו בסתר… החתולה! 🐈'],
    ['כמה שכבות יש בעוגת יום הולדת בתחנה?', 'כמו במכל – סופרים וכופלים! 🎂'],
    ['מה אמרה החתולה כשהתחנה הושלמה?', '"עכשיו יש לי עיר שלמה לשחק בה!" 🏙️'],
    ['למה האסטרונאוטים מאושרים?', 'כי בניתם להם בית בחלל! 🛰️❤️']
  ]
};
