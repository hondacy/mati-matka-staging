// ===== כיתה ד' ספר 12 חלק 1 – "כורים אבני חן בשביטים!" (content) =====
// Comets fly past the moon base. The team catches them and digs a mine into each one for precious stones.
// Every chapter of book 12 is a mission; in the game, each round is a gem: dig to find it, then strike the right answer to mine it.
const CFG = {
  id: 'g4-b12-p1',
  name: "כיתה ד' ספר 12 חלק 1",
  key: 'mm_progress_g4b12p1',
  unit: 'משימה',
  doneTitle: 'השביט נכרה! ⛏️',
  homeLabel: 'למכרה שלי ⛏️',
  plainBars: true,
  routes: {},                            // filled by part4.js (the treasure chest)
  quizDoneHTML: (st) => `<p class="sub" style="font-size:1.2rem">${st.mission} – הושלם! האבנים בדרך לתיבת האוצר.</p>`
};

const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const fOpts = (right, wrongs) => { // fraction options [n,d] with distinct VALUES
  const seen = new Set([right[0] / right[1]]), out = [{ html: F(...right), correct: true }];
  for (const w of wrongs) { const v = w[0] / w[1]; if (w[0] < 0 || w[1] <= 0 || seen.has(v)) continue; seen.add(v); out.push({ html: F(...w) }); if (out.length === 4) break; }
  return shuffle(out);
};
const txtOpts = (right, wrongs) => shuffle([{ html: right, correct: true }, ...wrongs.map(w => ({ html: w }))]);
const POW = (b, e) => `<span class="ltr pow">${b}<sup>${e}</sup></span>`;

// a small bar chart (SVG) for the data mission. data: [[label, value, color], ...]
function barChart(data, unit = 1) {
  const W = 300, H = 170, max = Math.max(...data.map(d => d[1])), top = Math.ceil(max / (2 * unit)) * 2 * unit, bw = 46, gap = (W - 40 - data.length * bw) / (data.length + 1);
  const y = (v) => 20 + (H - 50) * (1 - v / top);
  let grid = '';
  for (let v = 0; v <= top; v += top / 4) grid += `<line x1="34" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#d6dbe8" stroke-width="1"/><text x="28" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#2d3454" direction="ltr">${v}</text>`;
  const bars = data.map(([lab, v, c], i) => { const x = 40 + gap + (data.length - 1 - i) * (bw + gap);   // first item on the right (RTL)
    return `<rect x="${x}" y="${y(v)}" width="${bw}" height="${y(0) - y(v)}" rx="6" fill="${c}" stroke="#2d3454" stroke-width="2"/><text x="${x + bw / 2}" y="${H - 12}" font-size="13" font-weight="700" text-anchor="middle" fill="#2d3454">${lab}</text>`; }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:340px" aria-hidden="true">${grid}${bars}</svg>`;
}
const GEMS4 = [['אודם', '#e0434f'], ['ספיר', '#3a6fc4'], ['ברקת', '#2e9e5b'], ['אחלמה', '#7c5cd6']];
function gemData() { // 4 distinct values, multiples of 2
  const vals = shuffle([2, 4, 6, 8, 10, 12, 14, 16]).slice(0, 4);
  return GEMS4.map(([n, c], i) => [n, vals[i], c]);
}

// ---------- mission 1: fraction of a quantity ----------
const fracQtyQuestions = [
  () => { const d = pick([2, 3, 4, 5, 6]), n = d * rnd(2, 9);
    return { prompt: `<span class="ltr">${F(1, d)}</span> מתוך ${n} אבנים הן כמה אבנים?`, options: numOpts(n / d, [n - d, n / d + 1, d, n * 2]) }; },
  () => { const d = pick([3, 4, 5, 6, 8]), k = rnd(2, d - 1), n = d * rnd(2, 8), part = n / d;
    return { prompt: `<span class="ltr">${F(k, d)}</span> מתוך ${n} אבנים הן כמה אבנים?`, options: numOpts(part * k, [part, part * (k + 1), n - k, n / k === Math.floor(n / k) ? n / k : part * k + 2]) }; },
  () => { const n = 4 * rnd(3, 10);
    return { prompt: `במכרה ${n} אבנים. רבע מהן אדומות. כמה אבנים <b>לא</b> אדומות?`, options: numOpts(n - n / 4, [n / 4, n - 4, n / 2]) }; },
  () => { const d = pick([2, 3, 4, 5]), k = rnd(3, 9);
    return { prompt: `<span class="ltr">${F(1, d)}</span> מהאבנים בעגלה הן ${k} אבנים. כמה אבנים יש בעגלה?`, options: numOpts(k * d, [k + d, k * (d - 1), k * d + d]) }; },
  () => { const a = 2 * rnd(5, 12), b = 3 * rnd(3, 9), ha = a / 2, tb = b / 3;
    const right = ha > tb ? 'חצי מ־' + a : ha < tb ? 'שליש מ־' + b : 'שניהם שווים';
    return { prompt: `מה יותר: חצי מ־${a} אבנים או שליש מ־${b} אבנים?`, options: txtOpts(right, ['חצי מ־' + a, 'שליש מ־' + b, 'שניהם שווים'].filter(x => x !== right)) }; },
  () => { const d = pick([3, 4, 6]), n = d * pick([2, 3, 4]);
    return { prompt: `${n / d} אבנים מתוך ${n} אבנים הן איזה חלק?`, options: fOpts([1, d], [[1, n / d], [n / d, d], [1, n], [d, n]]) }; },
  () => { const n = 4 * rnd(3, 25);
    return { prompt: `לסלע יש ${n} גרם. <span class="ltr">${F(3, 4)}</span> ממנו הם אבן חן. כמה גרם אבן חן יש בסלע?`, options: numOpts(n / 4 * 3, [n / 4, n - 3, n / 2]) }; },
  () => { const [f, ans, w] = pick([[[1, 3], 20, [30, 15, 3]], [[1, 4], 15, [25, 4, 40]], [[1, 2], 30, [20, 12, 50]], [[3, 4], 45, [30, 34, 75]]]);
    return { prompt: `כמה דקות הן <span class="ltr">${F(...f)}</span> שעה?`, options: numOpts(ans, w) }; }
];

// ---------- mission 2: multiplication & division part B ----------
const mulDivBQuestions = [
  () => { const a = rnd(13, 89), b = rnd(3, 9), v = a * b, t = Math.floor(a / 10), u = a % 10, noCarry = t * b * 10 + (u * b) % 10;
    return { prompt: `<span class="ltr">${a} × ${b} = ?</span>`, options: numOpts(v, [noCarry, v + 10, a * (b - 1)]) }; },
  () => { const a = rnd(102, 389), b = rnd(2, 4), v = a * b;
    return { prompt: `<span class="ltr">${a} × ${b} = ?</span>`, options: numOpts(v, [v + 100, v - 10, a + a * b - a + b]) }; },
  () => { const d = rnd(3, 9), q = rnd(3, 12), r = rnd(1, d - 1), n = q * d + r;
    return { prompt: `<span class="ltr">${n} : ${d} = ${q}</span> ושארית... כמה?`, options: numOpts(r, [r + 1 < d ? r + 1 : r - 1, d, q]) }; },
  () => { const d = rnd(3, 8), q = rnd(4, 12), r = rnd(1, d - 1), n = q * d + r;
    return { prompt: `${n} אבנים מעמיסים על עגלות, ${d} אבנים בכל עגלה. כמה עגלות יהיו <b>מלאות</b>?`, options: numOpts(q, [q + 1, r, q - 1]) }; },
  () => { const d = rnd(3, 8), q = rnd(4, 12), r = rnd(1, d - 1), n = q * d + r;
    return { prompt: `${n} כורים עולים לעגלות, ${d} בכל עגלה. כמה עגלות צריך כדי שכולם יעלו?`, options: numOpts(q + 1, [q, q + 2, r]) }; },
  () => { const d = rnd(2, 5), q = rnd(102, 199), n = q * d;
    return { prompt: `חילוק במאונך: <span class="ltr">${n} : ${d} = ?</span>`, options: numOpts(q, [q + 10, q - 1, Math.floor(q / 10)]) }; },
  () => { const a = rnd(12, 29), b = rnd(11, 19), v = a * b;
    return { prompt: `<span class="ltr">${a} × ${b} = ?</span>`, extra: `<p class="sub">רמז: <span class="ltr">${a} × 10 + ${a} × ${b - 10}</span></p>`, options: numOpts(v, [a * 10 + b, v - a, a * (b - 10) * 10]) }; },
  () => { const d = rnd(3, 9), q = rnd(5, 15), r = rnd(1, d - 1);
    return { prompt: `מנת החילוק היא ${q}, המחלק הוא ${d} והשארית היא ${r}. מה המספר שחילקו?`, options: numOpts(q * d + r, [q * d, q * d - r, (q + r) * d]) }; }
];

// ---------- mission 3: prime and composite numbers ----------
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const COMPOSITES = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 25, 26, 27, 28, 33, 35, 39, 49, 51, 55, 57, 63, 65, 77, 81, 87, 91];
const primeQuestions = [
  () => { const p = pick(PRIMES), cs = shuffle(COMPOSITES).slice(0, 3);
    return { prompt: 'איזה גביש הוא מספר <b>ראשוני</b>?', options: numOpts(p, cs) }; },
  () => { const c = pick(COMPOSITES), ps = shuffle(PRIMES).slice(0, 3);
    return { prompt: 'איזה גביש הוא מספר <b>פריק</b>?', options: numOpts(c, ps) }; },
  () => { const p = pick(PRIMES.slice(2));
    return { prompt: `כמה מחלקים יש למספר הראשוני ${p}?`, options: numOpts(2, [1, 3, p]) }; },
  () => { const [n, right, wrongs] = pick([
      [12, '2 × 2 × 3', ['4 × 3', '2 × 6', '2 × 3 × 3']], [18, '2 × 3 × 3', ['2 × 9', '3 × 6', '2 × 2 × 3']], [20, '2 × 2 × 5', ['4 × 5', '2 × 10', '2 × 5 × 5']],
      [30, '2 × 3 × 5', ['5 × 6', '3 × 10', '2 × 3 × 3']], [28, '2 × 2 × 7', ['4 × 7', '2 × 14', '2 × 7 × 7']], [45, '3 × 3 × 5', ['5 × 9', '3 × 15', '3 × 5 × 5']]]);
    return { prompt: `מה הפירוק של ${n} לגורמים <b>ראשוניים</b>?`, options: txtOpts(`<span class="ltr">${right}</span>`, wrongs.map(w => `<span class="ltr">${w}</span>`)) }; },
  () => { const n = rnd(2, 60), ok = isPrime(n);
    return { prompt: `האם ${n} הוא מספר ראשוני?`, options: [{ html: 'כן', correct: ok }, { html: 'לא', correct: !ok }] }; },
  () => ({ prompt: 'המספר 1 הוא:', options: txtOpts('לא ראשוני ולא פריק', ['ראשוני', 'פריק']) }),
  () => ({ prompt: 'איזה מספר הוא המספר הראשוני ה<b>זוגי</b> היחיד?', options: numOpts(2, [4, 6, 8]) }),
  () => { const a = pick([10, 20, 30, 40, 50, 60, 70, 80]), cnt = PRIMES.filter(p => p > a && p < a + 10).length;
    return { prompt: `כמה מספרים ראשוניים יש בין ${a} ל־${a + 10}?`, options: numOpts(cnt, [cnt + 1, cnt + 2, cnt > 0 ? cnt - 1 : 3]) }; }
];

// ---------- mission 4: data and chance ----------
const dataQuestions = [
  () => { const d = gemData(), mx = d.reduce((a, b) => b[1] > a[1] ? b : a);
    return { prompt: 'איזו אבן נכרתה הכי הרבה?', extra: barChart(d), options: shuffle(d.map(x => ({ html: x[0], correct: x === mx }))) }; },
  () => { const d = gemData(), [a, b] = shuffle(d).slice(0, 2), hi = a[1] > b[1] ? a : b, lo = hi === a ? b : a, diff = hi[1] - lo[1];
    return { prompt: `בכמה ${hi[0]} יותר מ${lo[0]}?`, extra: barChart(d), options: numOpts(diff, [hi[1], diff + 2, hi[1] + lo[1]]) }; },
  () => { const d = gemData(), sum = d.reduce((s, x) => s + x[1], 0);
    return { prompt: 'כמה אבנים נכרו בסך הכול?', extra: barChart(d), options: numOpts(sum, [sum - 2, sum + 4, Math.max(...d.map(x => x[1])) * 4]) }; },
  () => { const v = shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 3), cols = [['אדומות', v[0]], ['כחולות', v[1]], ['ירוקות', v[2]]], mx = cols.reduce((a, b) => b[1] > a[1] ? b : a);
    return { prompt: `בשק ${v[0]} אבנים אדומות, ${v[1]} כחולות ו־${v[2]} ירוקות. שולפים אבן בלי להסתכל. איזה צבע הכי סביר?`, options: shuffle(cols.map(c => ({ html: c[0].replace('ות', 'ה').replace('ירוקה', 'ירוקה'), correct: c === mx }))) }; },
  () => ({ prompt: 'בשק יש רק אבנים כחולות. שולפים אבן אחת. לשלוף אבן כחולה זה:', options: txtOpts('ודאי', ['אפשרי, אבל לא ודאי', 'בלתי אפשרי']) }),
  () => ({ prompt: 'בשק יש רק אבנים אדומות וכחולות. לשלוף אבן ירוקה זה:', options: txtOpts('בלתי אפשרי', ['ודאי', 'אפשרי']) }),
  () => { const per = pick([2, 5, 10]), k = rnd(2, 7);
    return { prompt: `בטבלה כל 💎 מייצג ${per} אבנים. בשורה של הספיר יש ${'💎'.repeat(k)}. כמה ספירים נכרו?`, options: numOpts(per * k, [k, per + k, per * (k + 1)]) }; },
  () => { const b = rnd(2, 5);
    return { prompt: `בשק אבן אדומה אחת ו־${b} אבנים כחולות. מה הסיכוי לשלוף את האדומה?`, options: fOpts([1, b + 1], [[1, b], [b, b + 1], [1, 2]]) }; }
];

// ---------- mission 5: powers ----------
const powerQuestions = [
  () => { const b = rnd(2, 5), e = b === 2 ? rnd(3, 5) : rnd(2, 3), v = b ** e;
    return { prompt: `${POW(b, e)} = ?`, options: numOpts(v, [b * e, b + e, b ** (e - 1)]) }; },
  () => { const b = pick([3, 5]), e = 4;
    return { prompt: `איך כותבים <span class="ltr">${Array(e).fill(b).join(' × ')}</span> בחזקה?`, options: txtOpts(POW(b, e), [POW(e, b), `<span class="ltr">${b} × ${e}</span>`, POW(b, e - 1)]) }; },
  () => { const k = rnd(2, 5), v = 10 ** k;
    return { prompt: `${POW(10, k)} = ?`, options: numOpts(v, [10 * k, 10 ** (k - 1), 10 ** (k + 1)]) }; },
  () => { const [a, b] = pick([[[2, 5], [5, 2]], [[2, 4], [4, 2]], [[3, 2], [2, 3]], [[2, 6], [6, 2]], [[3, 4], [4, 3]]]), va = a[0] ** a[1], vb = b[0] ** b[1];
    const right = va > vb ? '>' : va < vb ? '<' : '=';
    return { prompt: `איזה סימן מתאים? <span class="ltr">${a[0]}<sup>${a[1]}</sup> ? ${b[0]}<sup>${b[1]}</sup></span>`, options: ['>', '=', '<'].map(s => ({ html: `<span class="cmp">${s}</span>`, correct: s === right })) }; },
  () => { const k = rnd(3, 5);
    return { prompt: `בכל קומה במכרה כל מנהרה מתפצלת לשתיים. בקומה הראשונה יש 2 מנהרות. כמה מנהרות יש בקומה ${k}?`, extra: `<p class="sub">רמז: ${POW(2, k)}</p>`, options: numOpts(2 ** k, [2 * k, 2 ** (k - 1), 2 ** k + 2]) }; },
  () => { const n = rnd(3, 12);
    return { prompt: `${POW(n, 2)} = ?`, options: numOpts(n * n, [n * 2, n * n + n, (n - 1) * (n - 1)]) }; },
  () => { const cands = shuffle([[2, 3], [3, 2], [2, 4], [5, 2], [3, 3], [10, 2], [2, 5], [4, 3]]).slice(0, 4), vals = cands.map(([b, e]) => b ** e);
    if (new Set(vals).size < 4) return powerQuestions[6]();
    const mx = Math.max(...vals);
    return { prompt: 'איזו חזקה הכי <b>גדולה</b>?', options: shuffle(cands.map(([b, e], i) => ({ html: POW(b, e), correct: vals[i] === mx }))) }; },
  () => { const k = rnd(3, 9);
    return { prompt: `${POW(1, k)} = ?`, options: numOpts(1, [k, 0, 10]) }; }
];

const STATIONS = [
  {
    id: 'fracqty', title: 'שברים – חלק מכמות', mission: 'תופסים שביט', part: 'net', emoji: '☄️', color: '#22a6b3',
    intro: 'שביט עובר ליד הירח! זורקים רשת, תופסים אותו – וסופרים איזה חלק מהאבנים שבו שלנו.',
    video: { src: 'videos/mine1-fracqty.mp4', poster: 'videos/mine1-fracqty.jpg', title: 'חלק מכמות' },
    game: { title: 'כורים בשביט הראשון', sub: 'חלק מכמות', done: 'השביט נתפס!',
      rounds: [
        { type: 'fill', parts: 12, n: 4, prompt: `צבעו <span class="ltr">${F(1, 3)}</span> מ־12 האבנים`, label: 'בפס 12 אבנים. לחצו על אבן כדי לצבוע אותה.' },
        { type: 'mc', gen: () => fracQtyQuestions[0]() },
        { type: 'fill', parts: 10, n: 2, prompt: `צבעו <span class="ltr">${F(1, 5)}</span> מ־10 האבנים`, label: 'בפס 10 אבנים.' },
        { type: 'mc', gen: () => fracQtyQuestions[1]() },
        { type: 'fill', parts: 8, n: 6, prompt: `צבעו <span class="ltr">${F(3, 4)}</span> מ־8 האבנים`, label: 'בפס 8 אבנים.' },
        { type: 'mc', gen: () => fracQtyQuestions[2]() },
        { type: 'mc', gen: () => fracQtyQuestions[3]() },
        { type: 'mc', gen: () => fracQtyQuestions[7]() },
        { type: 'mc', gen: () => fracQtyQuestions[4]() }
      ] },
    quiz: { title: 'בדיקת השלל', count: 8, generators: fracQtyQuestions }
  },
  {
    id: 'muldivb', title: 'כפל וחילוק – חלק ב', mission: 'עגלות המכרה', part: 'cart', emoji: '🛒', color: '#ff8a3d',
    intro: 'האבנים יוצאות מהמכרה בעגלות! כופלים במאונך, מחלקים לעגלות – ושמים לב לשארית.',
    video: { src: 'videos/mine2-muldivb.mp4', poster: 'videos/mine2-muldivb.jpg', title: 'כפל וחילוק' },
    game: { title: 'מעמיסים את העגלות', sub: 'כפל במאונך וחילוק עם שארית', done: 'כל העגלות יצאו!',
      rounds: [
        { type: 'digits', a: 47, b: 3, op: '×' },
        { type: 'twostep', story: '29 אבנים מעמיסים על עגלות, 4 אבנים בכל עגלה.',
          steps: [{ q: 'כמה עגלות יהיו מלאות?', answer: 7, options: [7, 8, 6, 25] }, { q: 'כמה אבנים יישארו בחוץ?', answer: 1, options: [1, 3, 4, 0] }] },
        { type: 'mc', gen: () => mulDivBQuestions[0]() },
        { type: 'digits', a: 236, b: 4, op: '×' },
        { type: 'mc', gen: () => mulDivBQuestions[2]() },
        { type: 'twostep', story: '50 כורים צריכים לעלות לעגלות, 6 כורים בכל עגלה.',
          steps: [{ q: 'כמה עגלות מלאות?', answer: 8, options: [8, 9, 44, 7] }, { q: 'כמה עגלות צריך כדי שכולם יעלו?', answer: 9, options: [9, 8, 10, 2] }] },
        { type: 'mc', gen: () => mulDivBQuestions[5]() },
        { type: 'digits', a: 1238, b: 3, op: '×' },
        { type: 'mc', gen: () => mulDivBQuestions[6]() }
      ] },
    quiz: { title: 'בדיקת העגלות', count: 8, generators: mulDivBQuestions }
  },
  {
    id: 'primes', title: 'מספרים ראשוניים ומספרים פריקים', mission: 'הגבישים', part: 'crystal', emoji: '🔮', color: '#7c5cd6',
    intro: 'בעומק השביט יש גבישים! גביש "ראשוני" אי אפשר לסדר במלבן – רק בשורה אחת. מוצאים אותם!',
    video: { src: 'videos/mine3-primes.mp4', poster: 'videos/mine3-primes.jpg', title: 'מספרים ראשוניים' },
    game: { title: 'מחפשים גבישים ראשוניים', sub: 'ראשוני או פריק?', done: 'כל הגבישים נמצאו!',
      rounds: [
        { type: 'group', cond: 'מספרים ראשוניים', test: isPrime, nums: [2, 4, 7, 9, 11, 15] },
        { type: 'mc', gen: () => primeQuestions[2]() },
        { type: 'group', cond: 'מספרים פריקים', test: n => n > 1 && !isPrime(n), nums: [13, 14, 17, 21, 23, 25] },
        { type: 'mc', gen: () => primeQuestions[0]() },
        { type: 'mc', gen: () => primeQuestions[5]() },
        { type: 'group', cond: 'מספרים ראשוניים', test: isPrime, nums: [29, 31, 33, 37, 39, 41] },
        { type: 'mc', gen: () => primeQuestions[3]() },
        { type: 'odd', nums: [3, 5, 7, 9], odd: 9, why: '9 = 3 × 3 – הוא פריק, וכל השאר ראשוניים', hint: 'מי מהם מתחלק במספר אחר חוץ מ־1 ומעצמו?' },
        { type: 'mc', gen: () => primeQuestions[1]() }
      ] },
    quiz: { title: 'בדיקת הגבישים', count: 8, generators: primeQuestions }
  },
  {
    id: 'data', title: 'חקר נתונים וניתוח סיכויים', mission: 'מיון האוצר', part: 'chart', emoji: '📊', color: '#f05478',
    intro: 'האוצר גדל! ממיינים את האבנים, מסדרים בדיאגרמה – ובודקים מה הסיכוי לשלוף כל אבן.',
    video: { src: 'videos/mine4-data.mp4', poster: 'videos/mine4-data.jpg', title: 'נתונים וסיכויים' },
    game: { title: 'ממיינים את האוצר', sub: 'דיאגרמות וסיכויים', done: 'האוצר ממוין!',
      rounds: [
        { type: 'mc', gen: () => dataQuestions[0]() }, { type: 'mc', gen: () => dataQuestions[2]() },
        { type: 'mc', gen: () => dataQuestions[4]() }, { type: 'mc', gen: () => dataQuestions[1]() },
        { type: 'mc', gen: () => dataQuestions[6]() }, { type: 'mc', gen: () => dataQuestions[3]() },
        { type: 'mc', gen: () => dataQuestions[5]() }, { type: 'mc', gen: () => dataQuestions[7]() }
      ] },
    quiz: { title: 'בדיקת המיון', count: 8, generators: dataQuestions }
  },
  {
    id: 'powers', title: 'חזקות', mission: 'הפיר העמוק', part: 'shaft', emoji: '🕳️', color: '#ffc83c',
    intro: 'המשימה האחרונה: חופרים פיר עמוק אל לב השביט. בכל קומה המנהרות מתפצלות – ומגיעים לחזקות!',
    video: { src: 'videos/mine5-powers.mp4', poster: 'videos/mine5-powers.jpg', title: 'חזקות' },
    game: { title: 'חופרים אל לב השביט', sub: 'חזקות', done: 'הגענו ללב השביט!',
      rounds: [
        { type: 'mc', gen: () => powerQuestions[1]() }, { type: 'mc', gen: () => powerQuestions[0]() },
        { type: 'mc', gen: () => powerQuestions[5]() }, { type: 'mc', gen: () => powerQuestions[2]() },
        { type: 'mc', gen: () => powerQuestions[4]() }, { type: 'mc', gen: () => powerQuestions[3]() },
        { type: 'mc', gen: () => powerQuestions[7]() }, { type: 'mc', gen: () => powerQuestions[6]() }
      ] },
    quiz: { title: 'בדיקת הפיר', count: 8, generators: powerQuestions }
  }
];

// ---------- the miner robot's jokes: 10 per mission ----------
const JOKES = {
  fracqty: [
    ['למה השביט לא ברח מהרשת?', 'כי רק שליש ממנו רצה לברוח – והשאר נשאר! ☄️'],
    ['מה אמר חצי לרבע?', '"אני שווה שני רבעים – אז תכבד אותי!" 😎'],
    ['כמה זה רבע מ־12 אבני חן?', '3 – ועוד חיוך אחד בחינם 😁'],
    ['למה הרובוט הכורה אוהב שברים?', 'כי הוא תמיד שובר סלעים לחלקים! ⛏️'],
    ['מה אמר השביט כשנתפס ברשת?', '"נו טוב, לפחות אני חלק מהצוות!" 😄'],
    ['למה האבנים לא רבו על החלוקה?', 'כי כל אחת קיבלה בדיוק חלק שווה 🤝'],
    ['מה יותר כבד – חצי ק"ג אבנים או חצי ק"ג נוצות?', 'שווים! אבל האבנים כואבות יותר ברגל 🦶'],
    ['למה לשביט יש זנב?', 'כדי שנדע איזה חלק ממנו הוא הסוף 😄'],
    ['כמה דקות הן חצי שעה במכרה?', '30 – אבל עם קסדה זה מרגיש כמו 31 ⛑️'],
    ['מה אמר השלם לשבר?', '"אל תדאג, ביחד עם החברים שלך אתה שלם!" 💪']
  ],
  muldivb: [
    ['למה העגלה עצבנית?', 'כי נשארה לה שארית שלא נכנסה! 🛒'],
    ['מה אמרה השארית למחלק?', '"אני קטנה ממך – אבל אני כאן!" 😤'],
    ['איך קוראים לרובוט שאוהב לחלק?', 'רובו־חלוקה! 🤖'],
    ['למה הכפל במאונך עומד זקוף?', 'כי הוא לא רוצה ליפול לשארית 😅'],
    ['כמה עגלות צריך ל־10 אבנים, 3 בכל עגלה?', '4 – כי אסור להשאיר אבן לבד במכרה! 💎'],
    ['מה עושה מספר כשהוא מתחלק בלי שארית?', 'רוקד ריקוד ניצחון! 💃'],
    ['למה המסילה במכרה ישרה?', 'כי היא עשויה מסרגל 📏'],
    ['מה ההבדל בין עגלה מלאה לעגלה ריקה?', 'בעגלה ריקה אפשר לשבת 😆'],
    ['למה הכורה לוקח מחשבון לעבודה?', 'כי הוא חופר במספרים! 🔢'],
    ['מה אמרה העגלה ה־9 לעגלה ה־8?', '"תודה שהשארת לי את השארית!" 😂']
  ],
  primes: [
    ['למה המספר 7 בודד?', 'כי הוא ראשוני – אין לו חברים שמחלקים אותו! 🥲'],
    ['מה אמר 2 לכל שאר הראשוניים?', '"אני היחיד שזוגי פה!" 😎'],
    ['למה 1 לא מוזמן למסיבת הראשוניים?', 'כי הוא לא ראשוני וגם לא פריק – הוא פשוט 1 🤷'],
    ['איך יודעים שגביש הוא ראשוני?', 'מנסים לסדר אותו במלבן – והוא מסרב! 🔮'],
    ['למה 12 כל כך חברותי?', 'כי יש לו המון מחלקים! 🎉'],
    ['מה אמר 9 כשגילו שהוא פריק?', '"נו, 3 כפול 3 – לא ניחשתם?" 😏'],
    ['למה הגבישים זוהרים?', 'כי הם מתאמנים בפירוק לגורמים כל יום ✨'],
    ['מה הרובוט אומר לפני שהוא שובר גביש?', '"פירוק לגורמים – עכשיו!" ⛏️'],
    ['מי המספר הראשוני הכי גדול?', 'אין כזה! תמיד יש עוד אחד – כמו בדיחות שלי 😂'],
    ['למה 15 נעלב?', 'כי קראו לו פריק – והוא בכלל 3 כפול 5 💁']
  ],
  data: [
    ['למה הדיאגרמה גבוהה?', 'כי היא אכלה הרבה עמודות! 📊'],
    ['מה הסיכוי שהרובוט יספר בדיחה?', 'ודאי! 🤖'],
    ['מה הסיכוי לראות פיל בשביט?', 'בלתי אפשרי – אלא אם הוא אסטרונאוט 🐘'],
    ['למה האודם הכי שמח בטבלה?', 'כי העמודה שלו הכי גבוהה! ❤️'],
    ['איך הרובוט ממיין אבנים?', 'לפי צבע, גודל – ולפי כמה הן מצחיקות 💎'],
    ['מה אמר הספיר לברקת?', '"יש לך עמודה ירוקה מקנאה!" 💚'],
    ['למה שולפים אבן מהשק בלי להסתכל?', 'כדי שהסיכוי לא יתבייש 🙈'],
    ['מה הסיכוי שמחר יהיה יום שני אחרי יום ראשון?', 'ודאי! 📅'],
    ['למה הנתונים אוהבים טבלאות?', 'כי שם יש להם כיסא לשבת 🪑'],
    ['מה עושה דיאגרמה בחופש?', 'נחה על הציר! 😴']
  ],
  powers: [
    ['מה זה 2 בחזקת 3?', 'שני כורים, כל אחד עם שני חברים, כל אחד עם שני כלבים – 8! 🐶'],
    ['למה 10 בחזקת 6 גאה?', 'כי יש לו מיליון אפסים… טוב, שישה 😅'],
    ['מה אמר 1 בחזקת 100?', '"עדיין 1 – אותו אחד כמו תמיד!" 😎'],
    ['למה המנהרות במכרה מתפצלות?', 'כי הן אוהבות חזקות! 🕳️'],
    ['מה ההבדל בין 3 בחזקת 2 ל־2 בחזקת 3?', 'אחד – ו־9 פחות 8 זה כבר בדיחה 😂'],
    ['למה הרובוט אוהב ריבועים?', 'כי 5 בחזקת 2 זה 25 – כמו מספר הברגים שלו! 🔩'],
    ['איך קוראים לחזקה עצלנית?', 'חזקה בחזקת 1 – היא לא משתנה 😴'],
    ['מה עושה מספר בחדר כושר?', 'מתאמן להיות בחזקה! 💪'],
    ['כמה עמוק הפיר?', 'עמוק בחזקת עמוק! ⛏️'],
    ['מה אמרתי כשהגענו ללב השביט?', '"השביט הוא שלנו – והאוצר בתיבה!" 🏆']
  ]
};
