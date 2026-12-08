// ===== כיתה ד' ספר 10 חלק 1 – "בונים את טיל החץ!" (content) =====
const CFG = {
  id: 'g4-b10-p1',
  name: "כיתה ד' ספר 10 חלק 1",
  key: 'mm_progress_v1',
  unit: 'משימה',
  doneTitle: 'משימה הושלמה! 🚀',
  homeLabel: 'לטיל שלי 🚀',
  quizDoneHTML: (st) => `<p class="sub" style="font-size:1.2rem">${st.mission} הותקן בטיל החץ!</p><div class="center">${rocketSVG(STATIONS.filter(x => hasContent(x) && complete(x)).map(x => x.part), true)}</div>`
};
// ===== Content =====
// To add a new chapter: add an object to STATIONS with video / game / quiz.

// ---------- quiz generators for "fractions part A" ----------
const fractionsAQuestions = [
  // 1. which fraction is colored (picture)
  () => {
    const d = pick([3, 6, 4, 5, 8]); const n = rnd(1, d - 1);
    const cands = [[d - n, d], [n + 1, d], [n - 1, d], [n, d === 6 ? 3 : 6], [n, d + 1], [d, n]];
    const seen = new Set([`${n}/${d}`]); const wrong = [];
    for (const [a, b] of shuffle(cands)) {
      const k = `${a}/${b}`;
      if (a < 1 || seen.has(k) || a * d === n * b) continue; // skip duplicates and equal fractions
      seen.add(k); wrong.push([a, b]); if (wrong.length === 3) break;
    }
    return {
      prompt: 'איזה חלק מגוף הטיל כבר בנוי?',
      visual: [{ parts: d, filled: n }],
      options: shuffle([{ html: F(n, d), correct: true }, ...wrong.map(([a, b]) => ({ html: F(a, b) }))])
    };
  },
  // 2. name of a part
  () => {
    const d = pick([3, 6, 4, 5]);
    const others = shuffle(Object.keys(WORDS).map(Number).filter(x => x !== d && x <= 8)).slice(0, 3);
    return {
      prompt: `מחלקים גוף טיל ל־${d} חלקים שווים. איך נקרא כל חלק?`,
      visual: [{ parts: d, filled: 1 }],
      options: shuffle([{ html: WORDS[d], correct: true }, ...others.map(o => ({ html: WORDS[o] }))])
    };
  },
  // 3. numerator / denominator
  () => {
    const d = pick([3, 6, 5, 8]); const n = rnd(1, d - 1);
    const askDen = Math.random() < 0.5;
    const right = askDen ? d : n;
    const set = new Set([right, askDen ? n : d]);
    let k = 1; while (set.size < 4) { set.add(right + k); if (set.size < 4 && right - k > 0) set.add(right - k); k++; }
    return {
      prompt: `בשבר ${F(n, d)} — מה ${askDen ? 'המכנה' : 'המונה'}?`,
      options: shuffle([...set].slice(0, 4)).map(x => ({ html: String(x), correct: x === right }))
    };
  },
  // 4. equal fractions thirds <-> sixths
  () => {
    const n = rnd(1, 2);
    const wrong = n === 1 ? [F(1, 6), F(3, 6), F(2, 3)] : [F(2, 6), F(3, 6), F(5, 6)];
    return {
      prompt: `איזה שבר שווה ל־${F(n, 3)}?`,
      visual: [{ parts: 3, filled: n }],
      options: shuffle([{ html: F(2 * n, 6), correct: true }, ...wrong.map(h => ({ html: h }))])
    };
  },
  // 5. how many parts in a whole
  () => {
    const d = pick([3, 4, 5, 6, 8]);
    const plural = { 3: 'שלישים', 4: 'רבעים', 5: 'חמישיות', 6: 'שישיות', 8: 'שמיניות' }[d];
    const opts = shuffle([...new Set([d, d + 1, d - 1, d * 2])]).slice(0, 4);
    return {
      prompt: `כמה ${plural} יש בגוף טיל שלם אחד?`,
      options: opts.map(x => ({ html: String(x), correct: x === d }))
    };
  },
  // 6. mixed number from picture
  () => {
    const d = pick([3, 6]); const n = rnd(1, d - 1);
    return {
      prompt: 'כמה טילים בנינו? בחרו את המספר המתאים',
      visual: [{ parts: 1, filled: 1, color: '#7c5cd6' }, { parts: d, filled: n }],
      options: shuffle([
        { html: M(1, n, d), correct: true },
        { html: F(n, d) },
        { html: M(2, n, d) },
        { html: M(1, d - n === n ? n + 1 : d - n, d) }
      ])
    };
  },
  // 7. compare: more or less than half (intuitive)
  () => {
    const [n, d, more] = pick([[1, 3, false], [2, 3, true], [1, 6, false], [5, 6, true], [4, 6, true], [2, 6, false]]);
    return {
      prompt: `${F(n, d)} — האם זה יותר מחצי טיל או פחות?`,
      visual: [{ parts: 2, filled: 1, color: '#7c5cd6', label: 'חצי טיל' }, { parts: d, filled: n, label: LTR(F(n, d)) }],
      options: [{ html: 'יותר מחצי', correct: more }, { html: 'פחות מחצי', correct: !more }]
    };
  },
  // 8. whole as fraction
  () => {
    const d = pick([3, 6]);
    return {
      prompt: `${F(d, d)} שווה ל…`,
      options: shuffle([{ html: '1', correct: true }, { html: String(d) }, { html: '0' }, { html: F(1, d) }])
    };
  }
];


// ---------- mission 2: numbers up to a million ----------
const fuelQuestions = [
  () => { // value of a digit
    let n, s, i, dg; do { n = rnd(10000, 999999); s = String(n); i = rnd(0, s.length - 2); dg = +s[i]; } while (s.includes('0') || s.split(String(dg)).length !== 2);
    const p = s.length - 1 - i;
    const v = dg * 10 ** p;
    return { prompt: `מה הערך של הספרה ${dg} במספר ${NUM(n)}?`, options: numOpts(v, [dg * 10 ** (p - 1), dg * 10 ** (p + 1), dg]) };
  },
  () => { // biggest
    const ds = shuffle([rnd(1, 9), rnd(1, 9), rnd(0, 9), rnd(0, 9), rnd(1, 9)]);
    const perms = new Set(); while (perms.size < 4) { const p = shuffle(ds); if (p[0] !== 0) perms.add(+p.join('')); }
    const arr = [...perms], mx = Math.max(...arr);
    return { prompt: 'באיזה מכל יש הכי הרבה דלק?', options: shuffle(arr).map(x => ({ html: `<span class="ltr">${x.toLocaleString('en-US')}</span>`, correct: x === mx })) };
  },
  () => { // expanded form
    const a = rnd(1, 9), b = rnd(1, 9), c = rnd(1, 9);
    const v = a * 100000 + b * 10000 + c;
    return { prompt: `<span class="ltr">${(a * 100000).toLocaleString('en-US')} + ${(b * 10000).toLocaleString('en-US')} + ${c} = ?</span>`,
      options: numOpts(v, [a * 100000 + b * 10000 + c * 10, a * 100000 + b * 1000 + c, a * 10000 + b * 1000 + c]) };
  },
  () => { // mental add / subtract without regrouping
    const base = rnd(1, 8) * 10000 + rnd(1, 7) * 1000 + rnd(1, 7) * 100 + rnd(10, 99);
    const add = pick([1000, 1200, 2000, 300, 20000, 2100]);
    const plus = Math.random() < 0.6;
    const v = plus ? base + add : base - add;
    return { prompt: `<span class="ltr">${base.toLocaleString('en-US')} ${plus ? '+' : '−'} ${add.toLocaleString('en-US')} = ?</span>`,
      options: numOpts(v, [v + 100, v - 1000, v + 10000]) };
  },
  () => { // number before / after
    const n = rnd(2, 98) * 1000 + pick([0, 700, 500]);
    const before = Math.random() < 0.5, v = before ? n - 1 : n + 1;
    return { prompt: `איזה מספר בא ${before ? 'לפני' : 'אחרי'} ${NUM(n)}?`, options: numOpts(v, [before ? n + 1 : n - 1, before ? n - 100 : n + 100, before ? n - 1000 : n + 1000]) };
  },
  () => { // rounding to thousands
    const n = rnd(1, 89) * 1000 + rnd(1, 999);
    const v = Math.round(n / 1000) * 1000;
    return { prompt: `עגלו לאלפים שלמים: ${NUM(n)}`, options: numOpts(v, [v === Math.floor(n / 1000) * 1000 ? v + 1000 : v - 1000, Math.round(n / 100) * 100, Math.round(n / 10) * 10]) };
  },
  () => { // how many tanks of 1,000
    const k = rnd(12, 98);
    return { prompt: `כמה מכלים של <span class="ltr">1,000</span> ליטר צריך כדי למלא ${NUM(k * 1000)} ליטר?`, options: numOpts(k, [k % 10, k * 10, k * 100]) };
  },
  () => ({ prompt: 'כמה ספרות יש במספר מיליון?', extra: '<div class="codebox"><span class="ltr num-big">1,000,000</span></div>', options: numOpts(7, [6, 8, 10]) })
];

// ---------- mission 3: gematria ----------
const LETTERS = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
const LV = (ch) => ({ 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ל': 30, 'מ': 40, 'נ': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'צ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400 })[ch];
const gematriaQuestions = [
  () => { const ch = pick(LETTERS), v = LV(ch); const o = shuffle(LETTERS.filter(c => c !== ch)).slice(0, 3).map(LV);
    return { prompt: `מה הערך של האות <b class="big-letter">${ch}</b>?`, options: shuffle([v, ...o]).map(x => ({ html: String(x), correct: x === v })) }; },
  () => { const ch = pick(LETTERS), v = LV(ch); const o = shuffle(LETTERS.filter(c => c !== ch)).slice(0, 3);
    return { prompt: `איזו אות שווה <span class="num-big">${v}</span>?`, options: shuffle([ch, ...o]).map(x => ({ html: `<span class="big-letter">${x}</span>`, correct: x === ch })) }; },
  () => { const n = pick([24, 48, 99, 245, 376, 401, 770, 115, 316, 28]);
    const w = [n + 10, n - 1, n + 100].map(x => gemWrite(x));
    return { prompt: `איך כותבים את המספר <span class="num-big">${n}</span> בגימטרייה?`, options: shuffle([gemWrite(n), ...w]).map(x => ({ html: `<span class="big-letter">${x}</span>`, correct: x === gemWrite(n) })) }; },
  () => { const n = pick([15, 16]); const right = gemWrite(n);
    return { prompt: `איך כותבים ${n} באותיות?`, options: shuffle([right, n === 15 ? 'יה' : 'יו', n === 15 ? 'טז' : 'טו', n === 15 ? 'יד' : 'יז']).map(x => ({ html: `<span class="big-letter">${x}</span>`, correct: x === right })) }; },
  () => { const n = pick([18, 26, 48, 73, 99, 135, 248, 365, 520]);
    return { prompt: `פענחו את הקוד: <b class="big-letter">${gemWrite(n)}</b> = ?`, options: numOpts(n, [n + 10, n - 9, n + 100]) }; },
  () => { const [w, note] = pick([['בגד', ''], ['יד', 'כמו מספר המפרקים בכף היד!'], ['שנה', 'בערך מספר הימים בשנה העברית'], ['טיל', ''], ['חץ', ''], ['אבא', ''], ['גדי', '']]);
    const v = gemValue(w);
    return { prompt: `מה הערך של המילה <b class="big-letter">${w}</b>?`, options: numOpts(v, [v + 10, v + 1, v > 20 ? v - 10 : v + 20]) }; },
  () => { const [w, same, o] = pick([['קשר', 'קרש', ['קשת', 'רש', 'קשה']], ['רונית', 'נורית', ['רינה', 'נוי', 'תמר']], ['הודיה', 'יהודה', ['הדר', 'דויד', 'ידידה']]]);
    return { prompt: `לאיזו מילה יש בדיוק אותו ערך כמו <b class="big-letter">${w}</b>?`, options: shuffle([same, ...o]).map(x => ({ html: x, correct: x === same })) }; },
  () => { const [y, v, ev] = pick([['תשח', 708, 'הקמת מדינת ישראל'], ['תשכט', 729, 'ניל ארמסטרונג צעד על הירח'], ['תרלו', 636, 'המצאת הטלפון']]);
    return { prompt: `בשנת ה׳${y.slice(0, -1)}״${y.slice(-1)} – ${ev}. מה המספר של <b class="big-letter">${y}</b>?`, options: numOpts(v, [v + 10, v - 100, v + 1]) }; }
];

// ---------- mission 4: patterns ----------
function lightsRow(pattern, n) { let s = ''; for (let i = 1; i <= n; i++) s += lightHTML(pattern[(i - 1) % pattern.length], i); return `<div class="lights">${s}<span class="dots">…</span></div>`; }
const navQuestions = [
  () => { const pat = pick([['blue', 'blue', 'orange'], ['red', 'yellow', 'green', 'blue'], ['orange', 'blue', 'blue', 'green', 'green']]);
    const N = rnd(20, 99), right = pat[(N - 1) % pat.length];
    return { prompt: `איזה צבע תהיה נורה ${N}?`, extra: lightsRow(pat, pat.length * 2),
      options: [...new Set(pat)].map(c => ({ html: `${lightHTML(c, null, true)} ${LIGHT_NAME[c]}`, correct: c === right })) }; },
  () => { const N = rnd(20, 90), r = N % 3;
    return { prompt: `בכל שורה 3 מושבים, והמושבים ליד החלון הם 3, 6, 9… איפה מושב ${N}?`,
      options: [{ html: 'ליד החלון', correct: r === 0 }, { html: 'באמצע', correct: r === 2 }, { html: 'ליד המעבר', correct: r === 1 }] }; },
  () => { const s = rnd(1, 20), k = pick([3, 4, 5, 6]); const seq = [0, 1, 2, 3].map(i => s + i * k), v = s + 4 * k;
    return { prompt: `המשיכו את הסדרה: <span class="ltr">${seq.join(', ')}, ?</span>`, options: numOpts(v, [v + 1, v - 1, v + k]) }; },
  () => { const N = rnd(10, 30) * 3 + rnd(0, 2);
    return { prompt: `הבלשית חוקית יושבת במושב ${N}. איזה מושב נמצא בדיוק מאחוריה?`, options: numOpts(N + 3, [N + 1, N + 2, N - 3]) }; },
  () => { const k = rnd(5, 20), adj = Math.random() < 0.5; const a = adj ? k * 3 + 1 : k * 3, b = a + 1;
    return { prompt: `האם מושבים ${a} ו־${b} צמודים זה לזה באותה שורה?`, options: [{ html: 'כן', correct: adj }, { html: 'לא – הם בשורות שונות', correct: !adj }] }; },
  () => { const m = pick([3, 4, 5]), k = rnd(8, 20) * m;
    return { prompt: `איזה מספר הוא כפולה של ${m}?`, options: numOpts(k, [k + 1, k - 1, k + 2]) }; },
  () => { const pat = pick([['red', 'yellow', 'green', 'blue'], ['blue', 'blue', 'orange'], ['green', 'orange', 'orange', 'blue', 'red']]);
    return { prompt: 'כל כמה נורות הדגם חוזר?', extra: lightsRow(pat, Math.min(pat.length * 2 + 1, 11)), options: numOpts(pat.length, [2, 3, 4, 5, 6].filter(x => x !== pat.length).slice(0, 3)) }; },
  () => { const k = rnd(10, 30) * 3;
    return { prompt: 'בדגם כחול, כחול, כתום – הנורות הכתומות הן 3, 6, 9… איזו נורה כתומה?', extra: lightsRow(['blue', 'blue', 'orange'], 6),
      options: numOpts(k, [k + 1, k + 2, k - 1]) }; }
];

// ---------- mission 5: groups & odd one out ----------
const CONDS = [
  ['מספרים זוגיים', n => n % 2 === 0], ['מספרים אי־זוגיים', n => n % 2 === 1], ['מספרים שמתחלקים ב־10', n => n % 10 === 0],
  ['מספרים גדולים מ־3,333', n => n > 3333], ['מספרים שספרת המאות שלהם היא 5', n => Math.floor(n / 100) % 10 === 5],
  ['זוגיים וגם קטנים מ־50', n => n % 2 === 0 && n < 50]
];
function poolFor(test, want, total, gen) {
  const yes = [], no = []; let guard = 0;
  while ((yes.length < want || no.length < total - want) && guard++ < 2000) { const n = gen(); if (yes.includes(n) || no.includes(n)) continue; (test(n) ? yes : no).push(n); }
  return { yes: yes.slice(0, want), no: no.slice(0, total - want) };
}
const genFor = (name) => name.includes('3,333') ? () => rnd(2000, 4999) : name.includes('המאות') ? () => rnd(1000, 3999) : name.includes('50') ? () => rnd(10, 90) : () => rnd(10, 999);
const checkQuestions = [
  () => { const [name, test] = pick(CONDS); const { yes, no } = poolFor(test, 1, 4, genFor(name));
    return { prompt: `איזה מספר <b>שייך</b> לקבוצה: <span class="cond">${name}</span>?`, options: numOpts(yes[0], no) }; },
  () => { const [name, test] = pick(CONDS); const { yes, no } = poolFor(test, 3, 4, genFor(name));
    return { prompt: `איזה מספר <b>לא שייך</b> לקבוצה: <span class="cond">${name}</span>?`, options: numOpts(no[0], yes) }; },
  () => { const [nums, odd] = pick([[[20, 40, 60, 75], 75], [[12, 18, 24, 31], 31], [[505, 515, 525, 600], 600], [[1000, 2000, 3500, 4000], 3500], [[33, 44, 55, 67], 67], [[9, 18, 27, 35], 35]]);
    return { prompt: 'איזה חלק יוצא דופן?', options: shuffle(nums).map(x => ({ html: `<span class="ltr">${x.toLocaleString('en-US')}</span>`, correct: x === odd })) }; },
  () => ({ prompt: 'הקוד לכספת שייך לשתי הקבוצות: <span class="cond">זוגיים קטנים מ־3,333</span> וגם <span class="cond">ספרת המאות היא 5</span>. מה הקוד?',
    options: numOpts(2504, [2503, 3504, 2404]) }),
  () => { let qs; do { qs = [0, 1, 2, 3].map(() => [rnd(5, 49), rnd(5, 49)]); } while (qs.filter(([a, b]) => (a + b) % 2 === 0).length !== 1 || new Set(qs.map(q => q.join('+'))).size !== 4);
    return { prompt: 'בלי לפתור עד הסוף: לאיזה תרגיל יש תוצאה <b>זוגית</b>?', options: qs.map(([a, b]) => ({ html: `<span class="ltr">${a} + ${b}</span>`, correct: (a + b) % 2 === 0 })) }; },
  () => { const n = pick([3333, 50, 2050]); const [cond, inG] = n === 3333 ? ['גדולים מ־3,333', false] : n === 50 ? ['זוגיים וגם קטנים מ־50', false] : ['זוגיים וגם קטנים מ־2,050', false];
    return { prompt: `האם המספר ${NUM(n)} שייך לקבוצה: <span class="cond">${cond}</span>?`, options: [{ html: 'כן', correct: inG }, { html: 'לא', correct: !inG }] }; },
  () => { const nums = shuffle([14, 27, 30, 41, 58, 63, 72, 85]).slice(0, 6); const v = nums.filter(n => n % 2 === 0).length;
    return { prompt: `כמה מהמספרים האלה זוגיים? <span class="ltr">${nums.join(', ')}</span>`, options: numOpts(v, [v + 1, v - 1 >= 0 ? v - 1 : v + 2, 6 - v === v ? v + 2 : 6 - v]) }; },
  () => { const [name, test] = pick(CONDS.slice(0, 3)); const { yes, no } = poolFor(test, 1, 4, () => rnd(100, 999));
    return { prompt: `איזה חלק עובר את בדיקת האיכות? התנאי: <span class="cond">${name}</span>`, options: numOpts(yes[0], no) }; }
];

// Each chapter = a mission that installs one part of the Arrow rocket.
const STATIONS = [
  {
    id: 'fractions-a',
    title: 'שברים – חלק א׳',
    mission: 'גוף הטיל',
    part: 'body',
    emoji: '🚀',
    color: '#ff8a3d',
    intro: 'גוף הטיל הוא השלם. נבנה אותו חלק אחרי חלק – ונלמד שברים בדרך!',
    video: { src: 'videos/shlishim-veshishiyot.mp4', poster: 'videos/shlishim-veshishiyot.jpg', title: 'שלישים ושישיות' },
    game: {
      title: 'בונים את גוף הטיל', sub: 'מרכיבים חלקים בגוף הטיל', done: 'גוף הטיל הורכב!',
      rounds: [
        { type: 'fill', parts: 3, n: 1 },
        { type: 'fill', parts: 3, n: 2 },
        { type: 'fill', parts: 6, n: 1 },
        { type: 'fill', parts: 6, n: 5 },
        { type: 'fill', parts: 4, n: 3 },
        { type: 'equal', top: [3, 1], bottom: 6 },
        { type: 'fill', parts: 5, n: 2 },
        { type: 'equal', top: [3, 2], bottom: 6 },
        { type: 'equal', top: [2, 1], bottom: 6 },
        { type: 'fill', parts: 6, n: 6 }
      ]
    },
    quiz: { title: 'בדיקת המהנדסים', count: 8, generators: fractionsAQuestions }
  },
  {
    id: 'million', title: 'המספרים עד מיליון', mission: 'מנוע הדלק', part: 'engine', emoji: '⛽', color: '#22a6b3',
    intro: 'המנוע צריך כמות מדויקת של דלק. נמלא אותו במכלים של 1, 10, 100… עד 100,000 ליטר!',
    video: { src: 'videos/mission2-fuel.mp4', poster: 'videos/mission2-fuel.jpg', title: 'מכלים ובית המספרים' },
    game: {
      title: 'ממלאים את מנוע הדלק', sub: 'ממלאים מכלים לפי בית המספרים', done: 'מנוע הדלק מלא!',
      rounds: [
        { type: 'tanks', target: 1207 },
        { type: 'tanks', target: 30406 },
        { type: 'tanks', target: 52130 },
        { type: 'tanks', target: 20300, prompt: 'מלאו <b>עשרים אלף ושלוש מאות</b> ליטר' },
        { type: 'tanks', target: 124500 },
        { type: 'tanks', start: 34345, target: 35545, prompt: 'במנוע יש כבר <span class="ltr">34,345</span> ליטר. <b>הוסיפו <span class="ltr">1,200</span> ליטר</b>' },
        { type: 'tanks', target: 300071 },
        { type: 'tanks', target: 200050, prompt: 'מלאו <b>מאתיים אלף וחמישים</b> ליטר' },
        { type: 'tanks', start: 45780, target: 43580, prompt: 'במנוע יש <span class="ltr">45,780</span> ליטר. <b>הוציאו <span class="ltr">2,200</span> ליטר</b>' },
        { type: 'tanks', target: 405060 }
      ]
    },
    quiz: { title: 'בדיקת המנוע', count: 8, generators: fuelQuestions }
  },
  {
    id: 'gematria', title: 'גימטרייה', mission: 'קוד השיגור', part: 'nose', emoji: '🔐', color: '#7c5cd6',
    intro: 'בלי קוד – אין שיגור! הקוד כתוב באותיות, ולכל אות יש ערך.',
    video: { src: 'videos/mission3-code.mp4', poster: 'videos/mission3-code.jpg', title: 'ערכי האותיות' },
    game: {
      title: 'מקלידים את קוד השיגור', sub: 'כותבים מספרים באותיות', done: 'קוד השיגור הוקלד!',
      rounds: [
        { type: 'letters', target: 7 },
        { type: 'letters', target: 12 },
        { type: 'word', word: 'טיל', prompt: 'מה הערך של המילה <b>טיל</b>?' },
        { type: 'letters', target: 24 },
        { type: 'letters', target: 15 },
        { type: 'letters', target: 48 },
        { type: 'word', word: 'שנה', note: 'בערך מספר הימים בשנה העברית!' },
        { type: 'letters', target: 99 },
        { type: 'letters', target: 245 },
        { type: 'letters', target: 16 },
        { type: 'word', word: 'חץ', prompt: 'מה הערך של המילה <b>חץ</b>? (ץ שווה כמו צ)' },
        { type: 'letters', target: 770, prompt: 'קוד השיגור הסופי: <span class="num-big">770</span> (רמז: אפשר להשתמש ב־ת פעמיים)' }
      ]
    },
    quiz: { title: 'בדיקת הקוד', count: 8, generators: gematriaQuestions }
  },
  {
    id: 'detective', title: 'חוקיות – דגמים חוזרים', mission: 'מערכת הניווט', part: 'fins', emoji: '🧭', color: '#f05478',
    intro: 'הבלשית חוקית מגלה את החוקיות בנורות הניווט ובמושבי הצוות.',
    video: { src: 'videos/mission4-nav.mp4', poster: 'videos/mission4-nav.jpg', title: 'דגמים חוזרים' },
    game: {
      title: 'מכיילים את הניווט', sub: 'מגלים חוקיות בנורות ובמושבים', done: 'מערכת הניווט מכוילת!',
      rounds: [
        { type: 'beads', pattern: ['blue', 'blue', 'orange'], ask: 12, show: 9 },
        { type: 'beads', pattern: ['blue', 'blue', 'orange'], ask: 30 },
        { type: 'beads', pattern: ['blue', 'blue', 'orange'], ask: 31 },
        { type: 'seats', ask: 9 },
        { type: 'seats', ask: 60 },
        { type: 'beads', pattern: ['red', 'orange', 'yellow', 'blue'], ask: 40, show: 8 },
        { type: 'beads', pattern: ['red', 'orange', 'yellow', 'blue'], ask: 41, show: 8 },
        { type: 'seats', ask: 31 },
        { type: 'beads', pattern: ['green', 'green', 'blue', 'blue', 'orange'], ask: 50, show: 10 },
        { type: 'seats', ask: 47 }
      ]
    },
    quiz: { title: 'בדיקת הניווט', count: 8, generators: navQuestions }
  },
  {
    id: 'odd-one', title: 'יוצא מן הכלל', mission: 'בדיקה לפני שיגור', part: 'flame', emoji: '✅', color: '#3cb371',
    intro: 'בדיקת איכות אחרונה: מוצאים את החלקים הנכונים ואת מה שיוצא דופן. ואז – שיגור!',
    video: { src: 'videos/mission5-check.mp4', poster: 'videos/mission5-check.jpg', title: 'קבוצות ויוצא דופן' },
    game: {
      title: 'בקרת איכות', sub: 'בוחרים חלקים לפי תנאי', done: 'כל החלקים נבדקו!',
      rounds: [
        { type: 'group', cond: 'מספרים זוגיים', test: n => n % 2 === 0, nums: [14, 27, 30, 41, 58, 63] },
        { type: 'odd', nums: [20, 40, 75, 60], odd: 75, why: '75 – כל השאר עשרות שלמות', hint: 'שלושה מהם מסתיימים ב־0…' },
        { type: 'group', cond: 'מספרים שמתחלקים ב־5', test: n => n % 5 === 0, nums: [35, 52, 70, 81, 95, 100] },
        { type: 'odd', nums: [12, 31, 18, 24], odd: 31, why: '31 – הוא היחיד שאי־זוגי', hint: 'בדקו זוגי ואי־זוגי' },
        { type: 'group', cond: 'גדולים מ־3,333', test: n => n > 3333, nums: [3333, 4100, 2999, 3334, 5000, 3300] },
        { type: 'group', cond: 'זוגיים וגם קטנים מ־50', test: n => n % 2 === 0 && n < 50, nums: [14, 30, 58, 47, 22, 80] },
        { type: 'odd', nums: [505, 515, 600, 525], odd: 600, why: '600 – בשאר ספרת היחידות 5', hint: 'הסתכלו על ספרת היחידות' },
        { type: 'group', cond: 'ספרת המאות היא 5', test: n => Math.floor(n / 100) % 10 === 5, nums: [2504, 1530, 5021, 3555, 450, 1599] },
        { type: 'odd', nums: [9, 18, 35, 27], odd: 35, why: '35 – השאר כפולות של 9', hint: 'חשבו על לוח הכפל של 9' }
      ]
    },
    quiz: { title: 'בדיקה אחרונה לפני שיגור', count: 8, generators: checkQuestions }
  }
];

// ---------- the mole's jokes: 10 per mission, unlocked as missions open ----------
// [setup, punchline]
const JOKES = {
  'fractions-a': [
    ['למה השבר הלך לרופא?', 'כי הוא הרגיש קצת… לא שלם 🤒'],
    ['מה אמר המכנה למונה?', '"די כבר לעמוד עליי!" 😤'],
    ['מה אמר החצי לרבע?', '"אל תתבלבל – אני שווה פי שניים ממך!" 😎'],
    ['למה השליש לא הצליח להירדם?', 'כי חסרו לו עוד שני שלישים כדי להרגיש שלם 😴'],
    ['למה שתי שישיות אף פעם לא רבות עם שליש?', 'כי הן יודעות שהן שוות בדיוק! 🤝'],
    ['איך יודעים ששישית אוהבת חברים?', 'כי היא תמיד מחפשת עוד חמש כמוה! 👯'],
    ['מה אמרתי כשחפרתי רק חצי מנהרה?', '"זה לא כישלון – זו חצי הצלחה!" 🕳️'],
    ['למה קו השבר תמיד רגוע?', 'כי הוא באמצע – ולא צריך לבחור צד ⚖️'],
    ['המורה: "חילקתי עוגה ל־6. רוצה שישית?"', 'התלמיד: "אפשר לחלק אותה רק ל־2? אני רעב!" 🍰'],
    ['מה ההבדל בין פיצה שלמה לפיצה שלי?', 'הפיצה שלי תמיד נגמרת בשבר… כי אכלתי אותה 🍕']
  ],
  million: [
    ['למה שבע אף פעם לא רעב?', 'כי הוא… שבע! 😋'],
    ['מה אמר האפס לאחד?', '"בוא נעמוד ביחד – ונהיה עשר!" 🔟'],
    ['למה מיליון כל כך גאה בעצמו?', 'כי יש לו שישה אפסים – ואף אחד לא קורא לו "כלום"! 😏'],
    ['מה אמר מיליון למאה אלף?', '"תגדל פי 10 – ותבין אותי" 🧐'],
    ['איזה מספר הכי טוב במחבואים?', 'האפס – לא רואים אותו, אבל בלעדיו הכל משתנה! 🙈'],
    ['המורה: "מה בא אחרי 999,999?"', 'התלמיד: "הפסקה! אחרי כל כך הרבה ספירה מגיע לי" ⏸️'],
    ['כמה חפרפרות צריך כדי לחפור מיליון מנהרות?', 'רק אחת – אבל עם הרבה, הרבה סבלנות 🐾'],
    ['למה האחדות לא מתווכחות עם המאות?', 'כי הן יודעות מי גר בבית הגדול יותר 🏠'],
    ['איך יודעים שמכל של 100,000 ליטר שמח?', 'כי הוא מלא… בעצמו! ⛽'],
    ['מה ההבדל בין טיל לחפרפרת?', 'הטיל ממלא דלק – ואני ממלאת את האדמה בחורים! 🕳️']
  ],
  gematria: [
    ['כמה שווה המילה "חפרפרת" בגימטרייה?', '968! אני כמעט מיליון, לא? 🤩'],
    ['"אבא" שווה 4, ו"אמא" שווה 42.', 'עכשיו תשאלו בבית מי הבוס 😉'],
    ['"טיל" שווה 49 ו"חץ" שווה 98.', 'החץ שווה בדיוק פי 2 – בגלל זה הוא בשם! 🚀'],
    ['למה האות ת׳ לא ממהרת אף פעם?', 'כי היא שווה 400 – ושווה לחכות לה! ⏳'],
    ['מה אמרה א׳ ל־ב׳?', '"את שווה פי 2 ממני – אבל אני ראשונה בתור!" 🥇'],
    ['כמה שווה המילה "בדיחה"?', '29 – וזה עוד בלי הצחוק! 😂'],
    ['למה ט׳ ו־ו׳ תמיד ביחד ב־15?', 'כי הם החברים הכי טובים של המספר הזה! 🤗'],
    ['למה גימטרייה היא כתב סודי?', 'כי רק מי שיודע לספור יכול לקרוא אותה 🔐'],
    ['מה אמרה ש׳ ל־ק׳?', '"אל תתרגשי – בסוף כולנו מגיעות ל־ת׳" 😄'],
    ['למה אני לא כותבת בגימטרייה מתחת לאדמה?', 'כי חשוך – ואני לא רואה אם זה ט׳ או ח׳ 🔦']
  ],
  detective: [
    ['מה אמרה הבלשית חוקית כשגילתה את הדגם?', '"התיק סגור – הוא חוזר כל 3!" 🕵️‍♀️'],
    ['מה אמר 3 ל־6?', '"אתה הכפולה שלי!" – "לא, אתה החצי שלי!" 😆'],
    ['למה הנוסע במושב 60 כל כך שמח?', 'כי 60 כפולה של 3 – יש לו חלון! 🪟'],
    ['איך קוראים לבלש שחוזר על עצמו?', 'בלש־בלש־בלש… ושוב מההתחלה 🔁'],
    ['כחול, כחול, כתום, כחול, כחול… מה הבא?', 'כתום! וזו לא בדיחה – זו חוקיות 🟠'],
    ['למה אני אף פעם לא טסה במטוס?', 'כי אני תמיד מבקשת מושב ליד… האדמה ✈️'],
    ['מה ההבדל בין דגם חוזר לבין אח קטן?', 'דגם חוזר על עצמו – אח קטן חוזר על כל מה שאתם אומרים! 🙉'],
    ['למה הסדרה 2, 4, 6, 8 כל כך רגועה?', 'כי היא יודעת בדיוק מה מגיע אחריה 😌'],
    ['למה הנורה הכתומה תמיד מגיעה שלישית?', 'כי היא אוהבת להיות כפולה של 3 💡'],
    ['חוקית הבלשית שאלה: "איפה היית ביום 3, 6 ו־9?"', 'עניתי: "כפולות של 3? אז בטח בחלון של המנהרה!" 🐾']
  ],
  'odd-one': [
    ['תפוח, בננה, אגס וחפרפרת – מי יוצא דופן?', 'הבננה! היא היחידה שעקומה 🍌😂'],
    ['למה 7 לא הוזמן למסיבה של הזוגיים?', 'כי הוא הרגיש קצת… אי־זוגי 🎉'],
    ['מה אמר 75 כשראה את 20, 40 ו־60?', '"אני לא שונה – אני מיוחד!" ✨'],
    ['למה המספרים הזוגיים הולכים תמיד בזוגות?', 'כי לבד זה משעמם! 👫'],
    ['איך יודעים שחפרפרת יוצאת דופן?', 'היא היחידה שנכנסת הביתה דרך הרצפה! 🏠'],
    ['מה אמר 3,333 לקבוצה "גדולים מ־3,333"?', '"מה, אני לא מספיק גדול?" – "בדיוק כמוך זה לא מספיק!" 😅'],
    ['למה מהנדסי הטיל בודקים כל בורג פעמיים?', 'כי מספר זוגי של בדיקות – זה תמיד בטוח! 🔩'],
    ['מה אמר 1 לכל המספרים?', '"תזכרו – כולכם עשויים ממני!" 1️⃣'],
    ['מי שייך לקבוצה "כל מי שבונה את טיל החץ"?', 'אתם! ברוכים הבאים לצוות 🚀'],
    ['מה אמרתי לטיל רגע לפני השיגור?', '"תטוס הכי גבוה – ואני אחפור הכי עמוק!" 🌍']
  ]
};
